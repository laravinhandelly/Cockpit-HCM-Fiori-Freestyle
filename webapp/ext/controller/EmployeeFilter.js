sap.ui.define([
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeTableHelper"
], function (
    Filter,
    FilterOperator,
    MessageToast,
    EmployeeTableHelper
) {
    "use strict";

    return {

        onApply: function (oController) {

            var oTable = EmployeeTableHelper.getTable(oController);

            if (!oTable) {
                MessageToast.show(
                    "Tabela de colaboradores não encontrada."
                );
                return;
            }

            var aFilterConfiguration = [
                {
                    id: "filterEmployee",
                    property: "Employee",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterEmployeeName",
                    property: "EmployeeFullName",
                    operator: FilterOperator.Contains
                },
                {
                    id: "filterCompany",
                    property: "CompanyCode",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterPersonnelArea",
                    property: "PersonnelArea",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterPersonnelSubarea",
                    property: "PersonnelSubarea",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterEmployeeGroup",
                    property: "EmployeeGroup",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterEmployeeSubgroup",
                    property: "EmployeeSubgroup",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterOrgUnit",
                    property: "OrganizationalUnit",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterPosition",
                    property: "EmployeePosition",
                    operator: FilterOperator.EQ
                },
                {
                    id: "filterCostCenter",
                    property: "CostCenter",
                    operator: FilterOperator.EQ
                }
            ];

            var aFilters = [];

            aFilterConfiguration.forEach(function (oConfig) {

                var oInput = oController.byId(oConfig.id);

                if (!oInput) {
                    return;
                }

                var sValue = (oInput.getValue() || "").trim();

                if (sValue) {
                    aFilters.push(
                        new Filter(
                            oConfig.property,
                            oConfig.operator,
                            sValue
                        )
                    );
                }
            });

            oController._aEmployeeFilters = aFilters;

            var oBinding = EmployeeTableHelper.getBinding(oTable);

            if (oBinding) {
                oBinding.filter(aFilters);
            }

            MessageToast.show(
                aFilters.length
                    ? "Filtros aplicados à tabela de colaboradores."
                    : "Nenhum filtro foi informado."
            );
        },

        onClear: function (oController) {

            var aInputIds = [
                "filterEmployee",
                "filterEmployeeName",
                "filterCompany",
                "filterPersonnelArea",
                "filterPersonnelSubarea",
                "filterEmployeeGroup",
                "filterEmployeeSubgroup",
                "filterOrgUnit",
                "filterPosition",
                "filterCostCenter"
            ];

            aInputIds.forEach(function (sId) {

                var oInput = oController.byId(sId);

                if (oInput) {
                    oInput.setValue("");
                }
            });

            oController._aEmployeeFilters = [];

            var oTable = EmployeeTableHelper.getTable(oController);
            var oBinding = EmployeeTableHelper.getBinding(oTable);

            if (oBinding) {
                oBinding.filter([]);
            }

            MessageToast.show("Filtros removidos.");
        },

        onPersonnelAreaChange: function (oController) {

            var oInput = oController.byId("filterPersonnelSubarea");

            if (oInput) {
                oInput.setValue("");
            }
        },

        onEmployeeGroupChange: function (oController) {

            var oInput = oController.byId("filterEmployeeSubgroup");

            if (oInput) {
                oInput.setValue("");
            }
        }

    };
});
