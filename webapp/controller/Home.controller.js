sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "bookshop2/controller/CartController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/Device",
    "sap/f/LayoutType"
], (CartController, JSONModel, Fragment, MessageToast, Device, LayoutType) => {
    "use strict";

    var oBooksModel;
    var oBooksJsonModel;
    var modelAuthors = "AuthorsModel";
    return CartController.extend("bookshop2.controller.Home", {
        onInit() {

            oBooksJsonModel = new JSONModel();
            oBooksModel = this.getOwnerComponent().getModel();

            
            // oBooksModel.read("/Authors", {
            //     success: function(response){
            //         oBooksJsonModel.setData(response.results);
            //         oBooksModel = this.getView().setModel(oBooksJsonModel, modelAuthors);
            //         console.log(oBooksModel.getModel(modelAuthors).getData());
                    
            //     }.bind(this), 
            //     error:  function(error){
            //         debugger;
            //     }
            // }); 

            //Get Books data from odata where the Featured = X
            oBooksModel.read("/Books", {
                filters: [new sap.ui.model.Filter("Featured", sap.ui.model.FilterOperator.EQ, "X")],
                success: function(response){
                    oBooksJsonModel.setData(response.results);
                    // this.getView().setModel(oBooksJsonModel, "FeaturedBooksModel");
                    this.getView().setModel(oBooksJsonModel, "FeaturedBooksModel");
                    debugger;
                }.bind(this), 
                error:  function(error){
                    debugger;
                }
            });


            // Get the device width to set the size of the carousel
            var oDeviceModel = new JSONModel({
                pagesCount: Device.resize.width < 768 ? 1 : 2
            });
            this.getView().setModel(oDeviceModel, "settings");

            Device.resize.attachHandler(function (oParams) {
                oDeviceModel.setProperty("/pagesCount", oParams.width < 768 ? 1 : 2);
            });
            

            //" Comment - Put the code below in the Component.js file to set the CartListModel at the component level so that it can be accessed from any controller in the application. "
            // var oCartListJsonModel = new JSONModel( { items: [] } );
            // this.getOwnerComponent().setModel(oCartListJsonModel, "CartListModel");  

        },
        onExit: function () {
            sap.ui.Device.resize.detachHandler(this._onResize, this);
        },        
        onSeeAllBooksPress: function(oEvent){
            this.getOwnerComponent().getRouter().navTo("RouteAllBooks");
        },
        onGenreButtonPress: function(oEvent){
            var oButton = oEvent.getSource();
            var sGenre = oButton.getText();
            this.getOwnerComponent().getRouter().navTo("RouteAllBooks", {filterType: "genre", filterValue: sGenre}); //need to define the route in manifest.json with a parameter :genre or filterType , Filter Value for multiple filters
        },
        onBuyNowPress: function(oEvent){
            debugger;

            var oModel = this.getView().getModel();
            var oOrderPayload = {
                "Custname": "Aaron"
            };

            oModel.create("/Purchases", oOrderPayload, {
                success: function(response){
                    debugger;
                }.bind(this),
                error: function(error){
                    debugger;
                }
            });

        },
        onDisplayOrder: function (oEvent) {

            var oButton = oEvent.getSource();
            var oListItem = oButton.getParent().getParent();
            var oContext = oListItem.getBindingContext("FeaturedBooksModel");

            
            // Bind the detail page to the selected row's context
            // this.byId("_id_Home_DetailPage").setBindingContext(oContext);
            this.byId("_id_Home_DetailPage").setBindingContext(oContext, "FeaturedBooksModel");

            this.byId("_id_Home_FCL").setLayout(LayoutType.TwoColumnsBeginExpanded);
            
        },

        // ─── Close detail → collapse back to one column ───────────────────
        onCloseDetail: function () {
            this.byId("_id_Home_FCL").setLayout(LayoutType.OneColumn);
        }
    });
});