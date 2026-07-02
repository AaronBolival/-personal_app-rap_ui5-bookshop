sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/f/LayoutType"
], function (Controller, Fragment, MessageToast, JsonModel, LayoutType) {
    "use strict";

    return Controller.extend("bookshop2.controller.CartController", {

        onAddToCartPress: async function(oEvent){

            if (!this._oCartDialog) {  
                this._oCartDialog = await Fragment.load({
                    id: this.getView().getId(),
                    name: "bookshop2.view.fragments.AddToCart",
                    controller: this
                });
                this.getView().addDependent(this._oCartDialog);
            }
            
            //Get path from named model "FeaturedBooksModel" if the button was cliecked from Home controller, else get path from the default model
            if(oEvent.oSource.getBindingContext("FeaturedBooksModel")) {

                var sCompletePath = oEvent.oSource.getBindingContext("FeaturedBooksModel").getPath();
                oEvent.getSource().getModel("FeaturedBooksModel").getObject(sCompletePath);

                var sBookId = oEvent.oSource.getBindingContext("FeaturedBooksModel").getObject(sCompletePath).Bookid;
                var sAuthorId = oEvent.oSource.getBindingContext("FeaturedBooksModel").getObject(sCompletePath).Authorid;
                var sIsActiveEntry = oEvent.oSource.getBindingContext("FeaturedBooksModel").getObject(sCompletePath).IsActiveEntity;

                this._sPath = "/Books(Bookid=guid'" + sBookId + "',Authorid=guid'" + sAuthorId + "',IsActiveEntity=" + sIsActiveEntry + ")";                
            } else {
                this._sPath = oEvent.oSource.getBindingContext().getPath();
            }

            // this._sPath = oEvent.oSource.getBindingContext().getPath();
            this._oCartDialog.open();   

        }, 
        onYesBtnDialog: function (oEvent) {

            var sPath = this._sPath;
            var oSelectedBook = this.getView().getModel().getObject(sPath);
            var oCartModel = this.getOwnerComponent().getModel("CartListModel");
            var oCartListItems = this.getOwnerComponent().getModel("CartListModel").getProperty("/items");

            // ── Find if the book already exists in the cart ───────────────────
            var oExistingItem = oCartListItems.find(
                function (oItem) {
                    return oItem.Bookid === oSelectedBook.Bookid; // replace BookID with your actual unique key field
                }
            );

            if (oExistingItem) {
                // ── If the book already exists, increment the quantity ───────────
                // oExistingItem.Quantity += 1; // 🔁 replace Quantity with your actual quantity field
                MessageToast.show("Book is already in the cart!"); // Show a message instead of incrementing
                this.getOwnerComponent().getModel("CartListModel").refresh(); // Refresh the model to update the UI
            }   else {      
                
                // ── If the book does not exist, add it to the cart ─────────────
                var oCartItem = Object.assign({}, oSelectedBook, { Quantity: 1 , totalPrice: oSelectedBook.Price * 1 }); // Create a new object with Quantity and totalPrice
                
                oCartListItems.push(oCartItem); //from oSelectedBook to 

                this.getOwnerComponent().getModel("CartListModel").setProperty("/items", oCartListItems);
                MessageToast.show("Book added to cart!"); // Show a success message
                                
            }
            
            oCartModel.refresh(true); // Refresh the array to trigger UI updates (if necessary)
            this._oCartDialog.close();
        },
        onNoBtnDialog: function(){
            
            this._oCartDialog.close();
        }

    });
});