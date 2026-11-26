sap.ui.define([
    "sap/ui/model/Sorter",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeTableHelper"
], function (
    Sorter,
    EmployeeTableHelper
) {
    "use strict";

    return {

        onSort: function (oController, oEvent) {

            var oButton = oEvent.getSource();
            var sProperty = oButton.data("sortProperty");

            var oTable = EmployeeTableHelper.getTable(oController);

            if (!sProperty || !oTable) {
                return;
            }

            var oBinding = EmployeeTableHelper.getBinding(oTable);

            if (!oBinding) {
                return;
            }

            if (oController._sEmployeeSortProperty === sProperty) {

                oController._bEmployeeSortDescending =
                    !oController._bEmployeeSortDescending;

            } else {

                oController._sEmployeeSortProperty = sProperty;
                oController._bEmployeeSortDescending = false;
            }

            var bDescending =
                oController._bEmployeeSortDescending;

            oBinding.sort(
                new Sorter(sProperty, bDescending)
            );

            oTable.getColumns().forEach(function (oColumn) {

                var oHeader = EmployeeTableHelper.getColumnHeader(
                    oColumn,
                    oTable
                );

                if (
                    !oHeader ||
                    !oHeader.isA("sap.m.Button")
                ) {
                    return;
                }

                var sHeaderProperty = oHeader.data("sortProperty");

                if (sHeaderProperty === sProperty) {

                    oHeader.setIcon(
                        bDescending
                            ? "sap-icon://sort-descending"
                            : "sap-icon://sort-ascending"
                    );

                    oHeader.setTooltip(
                        bDescending
                            ? "Ordenação decrescente"
                            : "Ordenação crescente"
                    );

                } else {

                    oHeader.setIcon("sap-icon://sort");

                    oHeader.setTooltip(
                        "Ordenar por esta coluna"
                    );
                }
            });
        }

    };
});
