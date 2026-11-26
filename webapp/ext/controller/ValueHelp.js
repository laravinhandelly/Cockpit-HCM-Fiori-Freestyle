sap.ui.define([
    "sap/m/SelectDialog",
    "sap/m/StandardListItem",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (
    SelectDialog,
    StandardListItem,
    MessageToast,
    Filter,
    FilterOperator
) {
    "use strict";

    function openValueHelp(oController, oConfig) {

        var oModel = oController.getOwnerComponent().getModel();

        var oDialog = new SelectDialog({
            title: oConfig.title,
            noDataText: "Nenhum registro encontrado.",
            multiSelect: false,
            rememberSelections: false,

            search: function (oEvent) {
                searchValueHelp(oEvent, oConfig);
            },

            liveChange: function (oEvent) {
                searchValueHelp(oEvent, oConfig);
            },

            confirm: function (oEvent) {

                var oItem = oEvent.getParameter("selectedItem");

                if (!oItem) {
                    oDialog.destroy();
                    return;
                }

                var oData = oItem.getBindingContext().getObject();

                var oInput = oController.byId(oConfig.inputId);

                if (oInput) {
                    oInput.setValue(
                        oData[oConfig.returnField] || ""
                    );
                }

                if (oConfig.onSelect) {
                    oConfig.onSelect(oData);
                }

                oDialog.destroy();
            },

            cancel: function () {
                oDialog.destroy();
            }
        });

        var oTemplate = new StandardListItem({
            title: "{" + oConfig.displayField + "}",
            description: oConfig.descriptionField
                ? "{" + oConfig.descriptionField + "}"
                : "",
            info: oConfig.infoField
                ? "{" + oConfig.infoField + "}"
                : "",
            type: "Active"
        });

        oDialog.setModel(oModel);

        oDialog.bindAggregation("items", {
            path: "/" + oConfig.entitySet,
            parameters: {
                select: oConfig.fields.join(",")
            },
            filters: oConfig.filters || [],
            template: oTemplate
        });

        oController.getView().addDependent(oDialog);

        oDialog.open();
    }

    function searchValueHelp(oEvent, oConfig) {

        var sValue = oEvent.getParameter("value");

        if (sValue === undefined) {
            sValue = oEvent.getParameter("query");
        }

        sValue = (sValue || "").trim();

        var oBinding = oEvent.getSource().getBinding("items");

        if (!oBinding) {
            return;
        }

        var aFilters = (oConfig.filters || []).slice();

        if (sValue) {

            var aSearchFilters = oConfig.searchFields.map(function (sField) {

                return new Filter(
                    sField,
                    FilterOperator.Contains,
                    sValue
                );
            });

            aFilters.push(
                new Filter({
                    filters: aSearchFilters,
                    and: false
                })
            );
        }

        oBinding.filter(aFilters);
    }

    return {

        onOpenEmployee: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar colaborador",
                entitySet: "VHEmployee",
                inputId: "filterEmployee",
                returnField: "Employee",
                displayField: "Employee",
                descriptionField: "EmployeeName",
                fields: [
                    "Employee",
                    "EmployeeName",
                    "CompanyCode",
                    "PersonnelArea",
                    "PersonnelSubarea"
                ],
                searchFields: [
                    "Employee",
                    "EmployeeName"
                ]
            });
        },

        onOpenCompany: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar empresa",
                entitySet: "VHCompany",
                inputId: "filterCompany",
                returnField: "CompanyCode",
                displayField: "CompanyCode",
                descriptionField: "CompanyName",
                fields: [
                    "CompanyCode",
                    "CompanyName",
                    "Country"
                ],
                searchFields: [
                    "CompanyCode",
                    "CompanyName",
                    "Country"
                ]
            });
        },

        onOpenPersonnelArea: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar área de pessoal",
                entitySet: "VHPersonnelArea",
                inputId: "filterPersonnelArea",
                returnField: "PersonnelArea",
                displayField: "PersonnelArea",
                descriptionField: "PersonnelAreaDescription",
                fields: [
                    "PersonnelArea",
                    "PersonnelAreaDescription",
                    "CompanyCode",
                    "CountryGrouping"
                ],
                searchFields: [
                    "PersonnelArea",
                    "PersonnelAreaDescription",
                    "CompanyCode"
                ],
                onSelect: function () {
                    oController.byId("filterPersonnelSubarea").setValue("");
                }
            });
        },

        onOpenPersonnelSubarea: function (oController) {

            var sPersonnelArea = oController
                .byId("filterPersonnelArea")
                .getValue();

            if (!sPersonnelArea) {
                MessageToast.show(
                    "Selecione primeiro a área de pessoal."
                );
                return;
            }

            openValueHelp(oController, {
                title: "Selecionar subárea de pessoal",
                entitySet: "VHPersonnelSubarea",
                inputId: "filterPersonnelSubarea",
                returnField: "PersonnelSubarea",
                displayField: "PersonnelSubarea",
                descriptionField: "PersonnelSubareaDescription",
                fields: [
                    "PersonnelArea",
                    "PersonnelSubarea",
                    "PersonnelSubareaDescription"
                ],
                searchFields: [
                    "PersonnelArea",
                    "PersonnelSubarea",
                    "PersonnelSubareaDescription"
                ],
                filters: [
                    new Filter(
                        "PersonnelArea",
                        FilterOperator.EQ,
                        sPersonnelArea
                    )
                ]
            });
        },

        onOpenEmployeeGroup: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar grupo de empregados",
                entitySet: "VHEmployeeGroup",
                inputId: "filterEmployeeGroup",
                returnField: "EmployeeGroup",
                displayField: "EmployeeGroup",
                descriptionField: "EmployeeGroupDescription",
                fields: [
                    "EmployeeGroup",
                    "EmployeeGroupDescription"
                ],
                searchFields: [
                    "EmployeeGroup",
                    "EmployeeGroupDescription"
                ],
                onSelect: function () {
                    oController.byId("filterEmployeeSubgroup").setValue("");
                }
            });
        },

        onOpenEmployeeSubgroup: function (oController) {

            var sEmployeeGroup = oController
                .byId("filterEmployeeGroup")
                .getValue();

            if (!sEmployeeGroup) {
                MessageToast.show(
                    "Selecione primeiro o grupo de empregados."
                );
                return;
            }

            openValueHelp(oController, {
                title: "Selecionar subgrupo de empregados",
                entitySet: "VHEmployeeSubgroup",
                inputId: "filterEmployeeSubgroup",
                returnField: "EmployeeSubgroup",
                displayField: "EmployeeSubgroup",
                descriptionField: "EmployeeSubgroupDescription",
                infoField: "CountryGrouping",
                fields: [
                    "CountryGrouping",
                    "EmployeeGroup",
                    "EmployeeSubgroup",
                    "EmployeeSubgroupDescription"
                ],
                searchFields: [
                    "CountryGrouping",
                    "EmployeeGroup",
                    "EmployeeSubgroup",
                    "EmployeeSubgroupDescription"
                ],
                filters: [
                    new Filter(
                        "EmployeeGroup",
                        FilterOperator.EQ,
                        sEmployeeGroup
                    )
                ]
            });
        },

        onOpenOrgUnit: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar unidade organizacional",
                entitySet: "VHOrgUnit",
                inputId: "filterOrgUnit",
                returnField: "OrganizationalUnit",
                displayField: "OrganizationalUnitDescription",
                descriptionField: "OrganizationalUnit",
                fields: [
                    "OrganizationalUnit",
                    "OrganizationalUnitDescription",
                    "OrganizationalUnitShortText"
                ],
                searchFields: [
                    "OrganizationalUnit",
                    "OrganizationalUnitDescription",
                    "OrganizationalUnitShortText"
                ]
            });
        },

        onOpenPosition: function (oController) {

            openValueHelp(oController, {
                title: "Selecionar cargo",
                entitySet: "VHPosition",
                inputId: "filterPosition",
                returnField: "EmployeePosition",
                displayField: "PositionDescription",
                descriptionField: "EmployeePosition",
                fields: [
                    "EmployeePosition",
                    "PositionDescription",
                    "PositionShortText"
                ],
                searchFields: [
                    "EmployeePosition",
                    "PositionDescription",
                    "PositionShortText"
                ]
            });
        },

        onOpenCostCenter: function (oController) {

            var aFilters = [];

            var sCompanyCode = oController
                .byId("filterCompany")
                .getValue();

            if (sCompanyCode) {
                aFilters.push(
                    new Filter(
                        "CompanyCode",
                        FilterOperator.EQ,
                        sCompanyCode
                    )
                );
            }

            openValueHelp(oController, {
                title: "Selecionar centro de custo",
                entitySet: "VHCostCenter",
                inputId: "filterCostCenter",
                returnField: "CostCenter",
                displayField: "CostCenterDescription",
                descriptionField: "CostCenter",
                infoField: "ControllingArea",
                fields: [
                    "ControllingArea",
                    "CostCenter",
                    "CostCenterDescription",
                    "CompanyCode",
                    "ValidFrom",
                    "ValidTo"
                ],
                searchFields: [
                    "ControllingArea",
                    "CostCenter",
                    "CostCenterDescription",
                    "CompanyCode"
                ],
                filters: aFilters
            });
        }
    };
});
