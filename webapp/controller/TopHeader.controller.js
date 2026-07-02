sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";

    return Controller.extend("bookshop2.controller.TopHeader", {
        onInit() {
            
        },
        onOrderList: function(oEvent){
            this.getOwnerComponent().getRouter().navTo("RouteOrderList");
        },
        onCartPress: function(oEvent){

            var totalPrice = this.getOwnerComponent().getModel("CartListModel").getProperty("/items");
            var totalFinalPrice = totalPrice.reduce(function (acc, item) {
                return acc + item.totalPrice; // sum up totalPrice for all items
            }, 0);

            var oFinalPriceModel = new JSONModel({ totalAmount: totalFinalPrice, currency: "USD" });
            this.getOwnerComponent().setModel(oFinalPriceModel, "FinalPriceModel");

            this.getOwnerComponent().getModel("CartListModel").refresh(true); // Refresh the array to trigger UI updates (if necessary)

            this.getOwnerComponent().getRouter().navTo("RouteCartList");
            
        },
        onSearchItem: function(oEvent){
           
            this.getOwnerComponent()._sSearchItem = this.getView().byId("_IDGenSearchField").getValue();
            var sTitle = this.getOwnerComponent()._sSearchItem ;

            this.getOwnerComponent().getRouter().navTo("RouteAllBooks", {filterType: "title", filterValue: sTitle}); //need to define the route in manifest.json with a parameter :title: or filterType , FilterValue for multiple filters       
        },
        onLogoPress: function(oEvent){
            //Navigate to home page
            this.getOwnerComponent().getRouter().navTo("RouteHome");
        }
    });
});