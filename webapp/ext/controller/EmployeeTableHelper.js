sap.ui.define([], function () {
    "use strict";

    return {

        getTable: function (oController) {

            var oDeviceModel = oController.getView()
                .getModel("device");

            if (!oDeviceModel) {
                return null;
            }

            var bDesktop = oDeviceModel.getProperty(
                "/system/desktop"
            );

            return bDesktop
                ? oController.byId("employeeTableDesktop")
                : oController.byId("employeeTableMobile");
        },

        getBinding: function (oTable) {

            if (!oTable) {
                return null;
            }

            if (oTable.isA("sap.ui.table.Table")) {
                return oTable.getBinding("rows");
            }

            if (oTable.isA("sap.m.Table")) {
                return oTable.getBinding("items");
            }

            return null;
        },

        getColumnHeader: function (oColumn, oTable) {

            if (!oColumn || !oTable) {
                return null;
            }

            if (oTable.isA("sap.ui.table.Table")) {
                return oColumn.getLabel();
            }

            return oColumn.getHeader();
        }

    };
});
