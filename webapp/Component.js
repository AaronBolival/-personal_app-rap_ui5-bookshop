sap.ui.define([
    "sap/ui/core/UIComponent",
    "bookshop2/model/models",
    "sap/ui/model/json/JSONModel",
], (UIComponent, models, JSONModel) => {
    "use strict";

    return UIComponent.extend("bookshop2.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

                        var oCartListJsonModel = new JSONModel( { items: [] } );
            this.setModel(oCartListJsonModel, "CartListModel");  

            // enable routing
            this.getRouter().initialize();
        }
    });
});