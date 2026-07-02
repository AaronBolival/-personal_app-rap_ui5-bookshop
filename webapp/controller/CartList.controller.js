sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (Controller, JSONModel, MessageToast, MessageBox) => {
    "use strict";

    return Controller.extend("bookshop2.controller.CartList", {
        onInit() {

        },
        onQuantityChange: function (oEvent) {
            var oCartModel = this.getOwnerComponent().getModel("CartListModel");
            
            
            var totalPrice = oCartModel.getProperty("/items");
            totalPrice.forEach(
                function(item) 
                {
                    item.totalPrice = item.Price * item.Quantity; // replace Price and Quantity with your actual fields
                }
            );

            var finalTotalPrice = totalPrice.reduce(function (acc, item) {
                return acc + item.totalPrice; // sum up totalPrice for all items
            }, 0);

            this.getOwnerComponent().getModel("FinalPriceModel").setProperty("/totalAmount", finalTotalPrice); 
            this.getOwnerComponent().getModel("FinalPriceModel").refresh(true); // Refresh the model to update the UI
            
            oCartModel.refresh(true); //  Refresh to recalculate total in footer
        },

        // ── Remove a single item ─────────────────────────────────────────
        onRemoveItem: function (oEvent) {
            var oCartModel  = this.getOwnerComponent().getModel("CartListModel");
            var aCartItems  = oCartModel.getProperty("/items");

            // Get the index of the row that was clicked
            var oItem       = oEvent.getSource().getParent(); // ColumnListItem
            var oTable      = oItem.getParent();              // Table
            var iIndex      = oTable.indexOfItem(oItem);      // row index

            // Remove item at that index
            aCartItems.splice(iIndex, 1);
            oCartModel.setProperty("/items", aCartItems);
            oCartModel.refresh(true);

            MessageToast.show("Item removed from cart.");
        },

        // ── Clear entire cart ────────────────────────────────────────────
        onClearCart: function () {
            MessageBox.confirm("Are you sure you want to clear the cart?", {
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        var oCartModel = this.getOwnerComponent().getModel("CartListModel");
                        oCartModel.setProperty("/items", []);
                        oCartModel.refresh(true);
                        MessageToast.show("Cart cleared.");
                    }
                }.bind(this)
            });
        },

         // ── Navigate back ────────────────────────────────────────────────
        // onNavBack: function () {
        //     this.getOwnerComponent().getRouter().navTo("RouteHome");
        // },
       
        // ── Checkout ─────────────────────────────────────────────────────
        onCheckout1: function () {
            var oComponent = this.getOwnerComponent();
            var oCartModel = oComponent.getModel("CartListModel");
            var oOdataModel = oComponent.getModel();
            var aCartItems = this.getOwnerComponent()
                .getModel("CartListModel")
                .getProperty("/items");



            if (!aCartItems.length) {
                MessageToast.show("Your cart is empty!");
                return;
            }

            // Add your checkout / BAPI call logic here
            MessageToast.show("Proceeding to checkout...");

            oOdataModel.setUseBatch(true); // Enable batch to ensure individual request


            aCartItems.forEach(function(item) {
                var oOrderPayload = {
                    // Custdid: "550e8400-e29b-41d4-a716-446655440000", // for testing purposes, replace with actual customer ID field
                    Custname: "Aaron John Bolival", // for testing purposes, replace with actual customer name field
                    Authorid: item.Authorid, // Replace with actual author field
                    Bookid: item.Bookid, // Replace with actual book ID field
                    BookTitle: item.BookTitle, // Replace with actual book title field
                    TotalItem: item.Quantity, // Replace with actual quantity field
                    Price: item.Price, // Replace with actual price field
                    Currency: "USD", // Replace with actual currency if needed,
                    Status: "Order Processing" // Initial status for the order
               
                };

                // Queue - not sent yet
                oOdataModel.create("/Purchases", oOrderPayload );
            });

            oOdataModel.submitChanges({ // Send all queued requests in one batch
                success: function (oData, response) {        

                    console.log("batchResponses:", JSON.stringify(oData.__batchResponses));

                    var sSuccessMessage = "Checkout successful! Your order has been placed.";
                    MessageToast.show(sSuccessMessage);
                    oCartModel.setProperty("/items", []); // Clear the cart after successful checkout
                    oCartModel.refresh(true);
                },
                error: function (oError) {
                    var sErrorMessage = oError.message || "An error occurred during checkout.";
                    MessageBox.error(sErrorMessage);
                }
            }); 
            oCartModel.refresh(true);
        },
        onCheckout2: function () {
            var oComponent = this.getOwnerComponent();
            var oCartModel = oComponent.getModel("CartListModel");
            var oOdataModel = oComponent.getModel();
            var aCartItems = this.getOwnerComponent()
                .getModel("CartListModel")
                .getProperty("/items");


            var bHasErrors    = false;
            var iTotal        = aCartItems.length;
            var iCompleted    = 0;


            if (!aCartItems.length) {
                MessageToast.show("Your cart is empty!");
                return;
            }

            // Add your checkout / BAPI call logic here
            MessageToast.show("Proceeding to checkout...");

            var iCount = 0;
            aCartItems.forEach(function(item) {

                iCount++;
                item.totalPrice = item.Price * item.Quantity; // replace Price and Quantity with your actual fields
                item.totalPrice = parseFloat(item.totalPrice.toFixed(2)); // Format to 2 decimal places
                item.totalPrice = item.totalPrice.toString(); // Convert to string for OData payload

                var oOrderPayload = {
                    // Custdid: "550e8400-e29b-41d4-a716-446655440000", // for testing purposes, replace with actual customer ID field
                    Itemno : iCount, // item number
                    Custname: "My User Name", // for testing purposes, replace with actual customer name field
                    Authorid: item.Authorid, // Replace with actual author field
                    Bookid: item.Bookid, // Replace with actual book ID field
                    BookTitle: item.BookTitle, // Replace with actual book title field
                    TotalItem: item.Quantity, // Replace with actual quantity field
                    Price: item.totalPrice, // Replace with actual price field
                    Currency: "USD", // Replace with actual currency if needed,
                    Status: "Order Processing" // Initial status for the order
               
                };

                //create() fires immediately AND has its own success/error
                oOdataModel.create("/Purchases", oOrderPayload, {
                    success: function (oData, response) {
                        iCompleted++;
                        if (iCompleted === iTotal && !bHasErrors) {
                            MessageToast.show("Checkout successful! Your order has been placed.");
                            oCartModel.setProperty("/items", []); // Clear the cart after successful checkout
                            oCartModel.refresh(true);
                        }


                        //

                    },
                    error: function (oError) {
                        iCompleted++;
                        bHasErrors = true;

                        // RAP validation error comes here directly!
                        try {
                            var oBody = JSON.parse(oError.responseText);
                            var sErrorMessage = oBody.error.message.value || "Validation error occurred.";
                            MessageBox.error(sErrorMessage);
                        } catch (e) {  
                            var sErrorMessage = oError.message || "An error occurred during checkout.";
                            MessageBox.error(sErrorMessage);
                        }
                    }
                });

            });
            
        },
        onOrderList: function(oEvent){ 
            this.getOwnerComponent().getRouter().navTo("RouteOrderList");
        }


    });
});