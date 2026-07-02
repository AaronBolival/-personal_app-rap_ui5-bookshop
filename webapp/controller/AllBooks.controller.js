sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "bookshop2/controller/CartController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/f/LayoutType"

], (CartController, JSONModel, Fragment, MessageToast, Filter, FilterOperator, LayoutType) => {
    "use strict";

    return CartController.extend("bookshop2.controller.AllBooks", {
        onInit() {
            // ── Attach route matched handler
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteAllBooks").attachPatternMatched(this._onRouteMatched, this);

        },
        _onRouteMatched: function(oEvent) {
            // ── Get genre from URL parameter 
            
            var sFilterType = oEvent.getParameter("arguments").filterType;
            var sFilterValue = oEvent.getParameter("arguments").filterValue;
            var aFilters = [];

            if (sFilterType && sFilterValue) {
                if (sFilterType === "genre") {
                    aFilters.push(new Filter("GenreName", FilterOperator.EQ, sFilterValue));
                }
                if (sFilterType === "title") {
                    aFilters.push(new Filter("Title", FilterOperator.EQ, sFilterValue));
                }                
            }
            
            this.byId("_id_allbooks_gridlist")
                .getBinding("items")
                .filter(aFilters);
        },
        onDisplayOrder: function (oEvent) {

            var oButton = oEvent.getSource();
            var oListItem = oButton.getParent().getParent();
            var oContext = oListItem.getBindingContext();

            // Bind the detail page to the selected row's context
            this.byId("_id_AllBooks_DetailPage").setBindingContext(oContext);

            this.byId("_id_AllBooks_FCL").setLayout(LayoutType.TwoColumnsBeginExpanded);
            
        },

        // ─── Close detail → collapse back to one column ───────────────────
        onCloseDetail: function () {
            this.byId("_id_AllBooks_FCL").setLayout(LayoutType.OneColumn);
        }

    });
});