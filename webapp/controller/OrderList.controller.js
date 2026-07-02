sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/f/LayoutType"
], (Controller, JSONModel, MessageToast, MessageBox, LayoutType) => {
    "use strict";

    return Controller.extend("bookshop2.controller.OrderList", {
        onInit() {

        },
        onCancelOrder: function (oEvent) {

            var oButton = oEvent.getSource();
            var oContext = oButton.getBindingContext();
            var oModel   = this.getView().getModel();

            if(!oContext) {
                MessageToast.show("Could not determine the selected order.");
                return;
            }

            var sOrderId = oContext.getProperty("Orderid");
            var sItemNo = oContext.getProperty("Itemno");
            // var sPath = "/Purchases(guid'" + sOrderId + "')";
            var sPath = "/Purchases(Orderid=guid'" + sOrderId + "',Itemno=" + parseInt(sItemNo) + ")";


            MessageBox.confirm("Are you sure you want to cancel this " + sOrderId + " order?", {
                title: "Confirm Order Cancellation",
                onClose: function (sAction) {
                    if (sAction !== MessageBox.Action.OK) {
                        return;
                    }

                // Update the order status to "Cancelled" using the OData model
                oModel.update(sPath, { Status: "Cancelled" }, {
                    success: function () {
                        MessageToast.show("Order cancelled successfully.");
                        oModel.refresh(true);
                    },
                    error: function (oError) {
                        // Parse the error message for better feedback
                        var sMsg = "Failed to cancel the order.";
                        try {
                            var oResp = JSON.parse(oError.responseText);
                            sMsg = oResp.error.message.value || sMsg;
                        } catch (e) { /* ignore */ }
                        MessageBox.error(sMsg);
                    }
                    
                });
              

                }
            });

        },
        onAutoAccept: function (oEvent) {

            var oButton = oEvent.getSource();
            var oContext = oButton.getBindingContext();
            var oModel   = this.getView().getModel();

            if(!oContext) {
                MessageToast.show("Could not determine the selected order.");
                return;
            }

            var sOrderId = oContext.getProperty("Orderid");
            var sItemNo = oContext.getProperty("Itemno");
            
            var sPath = "/Purchases(Orderid=guid'" + sOrderId + "',Itemno=" + parseInt(sItemNo) + ")";

            MessageBox.confirm("Are you sure you want to cancel this " + sOrderId + " order?", {
                title: "Confirm Order Cancellation",
                onClose: function (sAction) {
                    if (sAction !== MessageBox.Action.OK) {
                        return;
                    }

                //ChangeStatus is the RAP determined action
                //This will call the ChangeStatusAutoAccept in RAP and update the status to "Auto Accepted" if the order is valid
                oModel.callFunction("/ChangeStatusAutoAccept", {
                    method: "POST",
                    urlParameters: {
                        Orderid: sOrderId,
                        Itemno:  sItemNo
                    },
                    success: function () {
                        MessageToast.show("Order updated successfully.");
                        oModel.refresh(true);
                    },
                    error: function (oError) {
                        MessageBox.error("Failed to update the order.");
                    }
                });                

                }
            });
        },
        onDisplayOrder: function (oEvent) {


            var oButton = oEvent.getSource();
            var oListItem = oButton.getParent().getParent();
            var oContext = oListItem.getBindingContext();

            // Bind the detail page to the selected row's context
            this.byId("_id_OrderList_DetailPage").setBindingContext(oContext);

            this.byId("_id_OrderList_FCL").setLayout(LayoutType.TwoColumnsMidExpanded);
            
        },
        onDeleteOrderRecord: function (oEvent) {
            var oButton = oEvent.getSource();
            var oContext = oButton.getBindingContext();
            var oModel   = this.getView().getModel();

            if(!oContext) {
                MessageToast.show("Could not determine the selected order.");
                return;
            }

            var sOrderId = oContext.getProperty("Orderid");
            var sItemNo = oContext.getProperty("Itemno");
            
            var sPath = "/Purchases(Orderid=guid'" + sOrderId + "',Itemno=" + parseInt(sItemNo) + ")";

            MessageBox.confirm("Are you sure you want to delete this " + sOrderId + " order?", {
                title: "Confirm Order History Deletion",
                onClose: function (sAction) {
                    if (sAction !== MessageBox.Action.OK) {
                        return;
                    }

                    // Delete the order record using the OData model - 
                    // Way 1: Using the remove method
                    // oModel.remove(sPath, {
                    //     success: function () {
                    //         MessageToast.show("Order history deleted successfully.");
                    //         oModel.refresh(true);
                    //     },
                    //     error: function (oError) {
                    //         // Parse the error message for better feedback
                    //         var sMsg = "Failed to delete the order history.";
                    //         try {
                    //             var oResp = JSON.parse(oError.responseText);
                    //             sMsg = oResp.error.message.value || sMsg;
                    //         } catch (e) { /* ignore */ }
                    //         MessageBox.error(sMsg);
                    //     }
                    // });

                    // Way 2: Using the callFunction method to call a custom action in RAP
                    oModel.callFunction("/DeleteOrderRecord", {
                        method: "POST",
                        urlParameters: {
                            Orderid: sOrderId,
                            Itemno:  sItemNo
                        },
                        success: function () {
                            MessageToast.show("Order history deleted successfully.");
                            oModel.refresh(true);
                        },
                        error: function (oError) {
                            MessageBox.error("Failed to delete the order history.");
                        }
                    });  

                    

                }
            });
        },
        onCloseDetail: function () {
            this.byId("_id_OrderList_FCL").setLayout(LayoutType.OneColumn);
        },
        onRefreshModel: function () {
            var oModel = this.getView().getModel();
            oModel.refresh(true);
        }

    });
});