
sap.ui.define([
    "sap/m/Table",
    "sap/m/Column",
    "sap/m/ColumnListItem",
    "sap/m/Text",
    "sap/m/Title",
    "sap/m/ObjectStatus",
    "sap/m/ObjectIdentifier",
    "sap/m/MessageStrip",
    "sap/m/SearchField",
    "sap/m/OverflowToolbar",
    "sap/m/ToolbarSpacer",
    "sap/m/VBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (
    Table,
    Column,
    ColumnListItem,
    Text,
    Title,
    ObjectStatus,
    ObjectIdentifier,
    MessageStrip,
    SearchField,
    OverflowToolbar,
    ToolbarSpacer,
    VBox,
    JSONModel,
    Filter,
    FilterOperator
) {
    "use strict";

    function formatDate(oDate) {
        var sDay = String(oDate.getDate()).padStart(2, "0");
        var sMonth = String(oDate.getMonth() + 1).padStart(2, "0");
        var sYear = oDate.getFullYear();

        return sDay + "/" + sMonth + "/" + sYear;
    }

    function createColumn(sTitle, sWidth, sMinScreenWidth, sHAlign) {
        var oColConfig = {
            width: sWidth,
            hAlign: sHAlign || "Begin",
            header: new Text({
                text: sTitle
            })
        };

        if (sMinScreenWidth) {
            oColConfig.minScreenWidth = sMinScreenWidth;
            oColConfig.demandPopin = true;
            oColConfig.popinDisplay = "Inline";
        }

        return new Column(oColConfig);
    }

    function createText(sPath) {
        return new Text({
            text: "{employees>" + sPath + "}",
            wrapping: false,
            tooltip: "{employees>" + sPath + "}"
        });
    }

    function createTable(oCounter, fnSearch) {

        var oSearchField = new SearchField({
            width: "15rem",
            placeholder: "Buscar colaborador, matrícula, empresa...",
            liveChange: fnSearch,
            search: fnSearch
        });

        var oTable = new Table({
            width: "100%",
            inset: false,
            growing: true,
            growingThreshold: 20,
            growingScrollToLoad: true,
            sticky: ["ColumnHeaders", "HeaderToolbar"],
            noDataText: "Nenhum colaborador ativo encontrado para esta data.",

            headerToolbar: new OverflowToolbar({
                content: [
                    new Title({
                        text: "Quadro de colaboradores",
                        level: "H5"
                    }),
                    new ToolbarSpacer(),
                    oSearchField,
                    oCounter
                ]
            }),

            columns: [
                createColumn("Colaborador", "auto"),
                createColumn("Empresa", "12%", "Tablet", "Center"),
                createColumn("Área de pessoal", "16%", "Tablet", "Center"),
                createColumn("Subárea", "12%", "Tablet", "Center"),
                createColumn("Grupo", "10%", "Tablet", "Center"),
                createColumn("Subgrupo", "12%", "Tablet", "Center"),

                // Sempre em popin para caber dentro da largura do Dialog.
                createColumn("Posição", "10rem", "9999px", "Begin"),
                createColumn("Unidade organizacional", "12rem", "9999px", "Begin")
            ],

            items: {
                path: "employees>/Employees",

                template: new ColumnListItem({
                    vAlign: "Middle",

                    cells: [
                        new ObjectIdentifier({
                            title: "{employees>EmployeeFullName}",
                            text: "Matrícula: {employees>Employee}"
                        }),
                        createText("CompanyCode"),
                        createText("PersonnelArea"),
                        createText("PersonnelSubarea"),
                        createText("EmployeeGroup"),
                        createText("EmployeeSubgroup"),
                        createText("EmployeePosition"),
                        createText("OrganizationalUnit")
                    ]
                })
            }
        });

        oTable.addStyleClass("hcmActiveEmployeeTable");

        return oTable;
    }

    function readEmployees(oModel, oReferenceDate) {

        return new Promise(function (resolve, reject) {

            if (!oModel) {
                reject(new Error("Modelo OData não disponível."));
                return;
            }

            if (
                !(oReferenceDate instanceof Date) ||
                isNaN(oReferenceDate.getTime())
            ) {
                reject(new Error("Data de referência inválida."));
                return;
            }

            var sYear = oReferenceDate.getFullYear();

            var sMonth = String(
                oReferenceDate.getMonth() + 1
            ).padStart(2, "0");

            var sDay = String(
                oReferenceDate.getDate()
            ).padStart(2, "0");

            var sDate = sYear + "-" + sMonth + "-" + sDay;

            var sPath =
                "/EmployeeActive(p_KeyDate=datetime'" +
                sDate +
                "T00%3A00%3A00')/Set";

            oModel.read(sPath, {

                success: function (oData) {
                    resolve(oData.results || []);
                },

                error: function (oError) {
                    reject(oError);
                }

            });
        });
    }

    return {

        create: function (oModel, oReferenceDate) {

            var oTitle = new Title({
                text: "Colaboradores ativos",
                level: "H4"
            }).addStyleClass("hcmHiringTitle");

            var oDate = new Text({
                text: "Data de referência: " + formatDate(oReferenceDate)
            }).addStyleClass("hcmHiringPeriod");

            var oHeader = new VBox({
                width: "100%",
                items: [
                    oTitle,
                    oDate
                ]
            }).addStyleClass("hcmHiringHeader");

            var oCounter = new ObjectStatus({
                text: "Carregando...",
                state: "Information",
                inverted: true
            });

            var oMessage = new MessageStrip({
                text: "",
                type: "Information",
                showIcon: true,
                visible: false
            }).addStyleClass("sapUiSmallMarginBottom");

            var oTable;

            function onSearch(oEvent) {

                var sQuery = (
                    oEvent.getParameter("newValue") ||
                    oEvent.getParameter("query") ||
                    ""
                ).trim();

                var oBinding = oTable.getBinding("items");

                if (!oBinding) {
                    return;
                }

                if (!sQuery) {
                    oBinding.filter([]);
                } else {

                    var oFilter = new Filter({
                        filters: [
                            new Filter(
                                "EmployeeFullName",
                                FilterOperator.Contains,
                                sQuery
                            ),
                            new Filter(
                                "Employee",
                                FilterOperator.Contains,
                                sQuery
                            ),
                            new Filter(
                                "CompanyCode",
                                FilterOperator.Contains,
                                sQuery
                            ),
                            new Filter(
                                "PersonnelArea",
                                FilterOperator.Contains,
                                sQuery
                            ),
                            new Filter(
                                "OrganizationalUnit",
                                FilterOperator.Contains,
                                sQuery
                            )
                        ],
                        and: false
                    });

                    oBinding.filter([oFilter]);
                }

                var iCount = oBinding.getLength();

                oCounter.setText(
                    iCount +
                    (iCount === 1 ? " colaborador" : " colaboradores")
                );
            }

            oTable = createTable(oCounter, onSearch);

            oTable.setBusy(true);

            var oContainer = new VBox({
                width: "100%",

                items: [
                    oHeader,
                    oMessage,
                    oTable
                ]
            }).addStyleClass("hcmActiveEmployeeDetail");

            readEmployees(oModel, oReferenceDate)

                .then(function (aEmployees) {

                    var oJsonModel = new JSONModel({
                        Employees: aEmployees
                    });

                    oTable.setModel(oJsonModel, "employees");

                    oCounter.setText(
                        aEmployees.length +
                        (aEmployees.length === 1
                            ? " colaborador"
                            : " colaboradores")
                    );

                    oCounter.setState(
                        aEmployees.length > 0 ? "Success" : "None"
                    );

                    oTable.setBusy(false);
                })

                .catch(function (oError) {

                    oCounter.setText("Falha na consulta");
                    oCounter.setState("Error");

                    oMessage.setType("Error");

                    oMessage.setText(
                        (oError && oError.message) ||
                        "Não foi possível carregar os colaboradores ativos."
                    );

                    oMessage.setVisible(true);

                    oTable.setBusy(false);
                });

            return oContainer;
        }
    };
});
