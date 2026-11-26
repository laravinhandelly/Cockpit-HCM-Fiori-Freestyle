sap.ui.define([
    "sap/m/VBox",
    "sap/m/HBox",
    "sap/m/Title",
    "sap/m/Text",
    "sap/m/ObjectStatus",
    "sap/m/ObjectIdentifier",
    "sap/m/MessageStrip",
    "sap/m/Table",
    "sap/m/Column",
    "sap/m/ColumnListItem",
    "sap/m/DatePicker",
    "sap/m/Button",
    "sap/m/CheckBox",
    "sap/m/Label",
    "sap/m/OverflowToolbar",
    "sap/m/ToolbarSpacer",
    "sap/ui/model/json/JSONModel"
], function (
    VBox,
    HBox,
    Title,
    Text,
    ObjectStatus,
    ObjectIdentifier,
    MessageStrip,
    Table,
    Column,
    ColumnListItem,
    DatePicker,
    Button,
    CheckBox,
    Label,
    OverflowToolbar,
    ToolbarSpacer,
    JSONModel
) {
    "use strict";

    function formatDate(oDate) {
        var sDay = String(oDate.getUTCDate()).padStart(2, "0");
        var sMonth = String(oDate.getUTCMonth() + 1).padStart(2, "0");
        var sYear = oDate.getUTCFullYear();
        return sDay + "/" + sMonth + "/" + sYear;
    }

    function getDateTimestamp(oValue) {
        if (oValue instanceof Date) {
            return oValue.getTime();
        }
        if (typeof oValue === "string") {
            var aMatch = oValue.match(/\/Date\((-?\d+)(?:[+-]\d+)?\)\//);
            if (aMatch) {
                return Number(aMatch[1]);
            }
            var oParsedDate = new Date(oValue);
            if (!isNaN(oParsedDate.getTime())) {
                return oParsedDate.getTime();
            }
        }
        if (typeof oValue === "number") {
            return oValue;
        }
        return null;
    }

    function formatHiringDate(oValue) {
        var iTimestamp = getDateTimestamp(oValue);
        if (iTimestamp === null) {
            return "";
        }
        var oDate = new Date(iTimestamp);
        return formatDate(oDate);
    }

    function toUtcTimestamp(oDate) {
        return Date.UTC(
            oDate.getFullYear(),
            oDate.getMonth(),
            oDate.getDate()
        );
    }

    function createText(sPath) {
        return new Text({
            text: "{employees>" + sPath + "}",
            wrapping: false,
            tooltip: "{employees>" + sPath + "}"
        });
    }

    function createTable(oCountStatus) {
        var oTable = new Table({
            width: "100%",
            growing: true,
            growingThreshold: 20,
            growingScrollToLoad: true,
            sticky: ["ColumnHeaders", "HeaderToolbar"],
            noDataText: "Nenhuma admissão ou reingresso encontrado no período selecionado.",
            headerToolbar: new OverflowToolbar({
                content: [
                    new Title({
                        text: "Registros encontrados",
                        level: "H5"
                    }),
                    new ToolbarSpacer(),
                    oCountStatus
                ]
            }),
            columns: [
                new Column({
                    width: "auto",
                    header: new Text({ text: "Colaborador" })
                }),
                new Column({
                    width: "11rem",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Movimentação" })
                }),
                new Column({
                    width: "8.5rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Data" })
                }),
                new Column({
                    width: "7.5rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Tipo de ação" })
                }),
                new Column({
                    width: "7.5rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Motivo" })
                })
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
                        new ObjectStatus({
                            text: "{employees>HiringTypeDescription}",
                            state: "{= ${employees>ActionType} === '01' ? 'Success' : 'Information' }",
                            icon: "{= ${employees>ActionType} === '01' ? 'sap-icon://add-employee' : 'sap-icon://employee-approvals' }"
                        }),
                        createText("HiringDateDisplay"),
                        createText("ActionType"),
                        createText("ActionReason")
                    ]
                })
            }
        });

        oTable.addStyleClass("hcmActiveEmployeeTable");
        return oTable;
    }

    function readHiring(oModel) {
        return new Promise(function (resolve, reject) {
            if (!oModel) {
                reject(new Error("Modelo OData não disponível."));
                return;
            }

            oModel.read("/EmployeeHiring", {
                success: function (oData) {
                    var aResults = (oData.results || []).map(function (oEmployee) {
                        return Object.assign({}, oEmployee, {
                            HiringDateDisplay: formatHiringDate(oEmployee.HiringDate)
                        });
                    });

                    aResults.sort(function (a, b) {
                        return getDateTimestamp(b.HiringDate) - getDateTimestamp(a.HiringDate);
                    });

                    resolve(aResults);
                },
                error: function (oError) {
                    reject(oError);
                }
            });
        });
    }

    return {
        create: function (oModel, oReferenceDate) {
            var iYear = oReferenceDate.getFullYear();
            var oDefaultDateFrom = new Date(iYear, 0, 1);
            var oDefaultDateTo = new Date(
                oReferenceDate.getFullYear(),
                oReferenceDate.getMonth(),
                oReferenceDate.getDate()
            );

            var aAllHiring = [];
            var oJsonModel = new JSONModel({ Employees: [] });

            // Cabeçalho limpo da seção de detalhes
            var oTitle = new Title({
                text: "Admissões e reingressos",
                level: "H4"
            }).addStyleClass("hcmHiringTitle");

            var oPeriod = new Text({
                text: ""
            }).addStyleClass("hcmHiringPeriod");

            var oCount = new ObjectStatus({
                text: "Carregando...",
                state: "Information",
                inverted: true // Cria a pílula colorida nativa do Fiori!
            });

            var oHeader = new VBox({
                width: "100%",
                items: [oTitle, oPeriod]
            }).addStyleClass("hcmHiringHeader");

            // Filtros
            var oDateFrom = new DatePicker({
                width: "11rem",
                displayFormat: "dd/MM/yyyy",
                valueFormat: "yyyy-MM-dd",
                dateValue: new Date(oDefaultDateFrom)
            });

            var oDateTo = new DatePicker({
                width: "11rem",
                displayFormat: "dd/MM/yyyy",
                valueFormat: "yyyy-MM-dd",
                dateValue: new Date(oDefaultDateTo)
            });

            var oAllHistory = new CheckBox({
                text: "Exibir todo o histórico disponível",
                selected: false
            });

            var oMessage = new MessageStrip({
                text: "",
                type: "Error",
                showIcon: true,
                visible: false
            }).addStyleClass("sapUiSmallMarginBottom");

            var oTable = createTable(oCount);
            oTable.setModel(oJsonModel, "employees");
            oTable.setBusy(true);

            function showError(sMessage) {
                oMessage.setText(sMessage);
                oMessage.setType("Error");
                oMessage.setVisible(true);
            }

            function applyFilter() {
                oMessage.setVisible(false);

                var bAllHistory = oAllHistory.getSelected();
                var aFilteredHiring;

                if (bAllHistory) {
                    aFilteredHiring = aAllHiring.slice();
                    oPeriod.setText("Período exibido: Todo o histórico disponível");
                } else {
                    var oFrom = oDateFrom.getDateValue();
                    var oTo = oDateTo.getDateValue();

                    if (!oFrom || !oTo || isNaN(oFrom.getTime()) || isNaN(oTo.getTime())) {
                        showError("Informe uma data inicial e uma data final válidas.");
                        return;
                    }

                    var iFrom = toUtcTimestamp(oFrom);
                    var iTo = toUtcTimestamp(oTo);

                    if (iFrom > iTo) {
                        showError("A data inicial não pode ser posterior à data final.");
                        return;
                    }

                    var iToExclusive = Date.UTC(
                        oTo.getFullYear(),
                        oTo.getMonth(),
                        oTo.getDate() + 1
                    );

                    aFilteredHiring = aAllHiring.filter(function (oEmployee) {
                        var iHiringDate = getDateTimestamp(oEmployee.HiringDate);
                        return iHiringDate !== null && iHiringDate >= iFrom && iHiringDate < iToExclusive;
                    });

                    oPeriod.setText(
                        "Período exibido: " + formatDate(new Date(iFrom)) + " a " + formatDate(new Date(iTo))
                    );
                }

                oJsonModel.setProperty("/Employees", aFilteredHiring);

                oCount.setText(
                    aFilteredHiring.length +
                    (aFilteredHiring.length === 1 ? " movimentação" : " movimentações")
                );

                oCount.setState(aFilteredHiring.length > 0 ? "Success" : "None");
            }

            var oApplyButton = new Button({
                text: "Filtrar",
                type: "Emphasized",
                icon: "sap-icon://filter",
                press: applyFilter
            });

            var oClearButton = new Button({
                text: "Redefinir",
                type: "Transparent",
                icon: "sap-icon://reset",
                press: function () {
                    oAllHistory.setSelected(false);
                    oDateFrom.setEnabled(true);
                    oDateTo.setEnabled(true);
                    oDateFrom.setDateValue(new Date(oDefaultDateFrom));
                    oDateTo.setDateValue(new Date(oDefaultDateTo));
                    oMessage.setVisible(false);
                    applyFilter();
                }
            });

            oAllHistory.attachSelect(function (oEvent) {
                var bAllHistory = oEvent.getParameter("selected");
                oDateFrom.setEnabled(!bAllHistory);
                oDateTo.setEnabled(!bAllHistory);

                if (!bAllHistory) {
                    oDateFrom.setDateValue(new Date(oDefaultDateFrom));
                    oDateTo.setDateValue(new Date(oDefaultDateTo));
                }
                applyFilter();
            });

            // Barra de filtros estilo FilterBar Fiori
            var oFilterBar = new HBox({
                width: "100%",
                wrap: "Wrap",
                alignItems: "End",
                justifyContent: "SpaceBetween",
                items: [
                    new HBox({
                        wrap: "Wrap",
                        alignItems: "End",
                        items: [
                            new VBox({
                                items: [
                                    new Label({ text: "Data inicial", labelFor: oDateFrom }),
                                    oDateFrom
                                ]
                            }).addStyleClass("hcmHiringFilterField"),
                            new VBox({
                                items: [
                                    new Label({ text: "Data final", labelFor: oDateTo }),
                                    oDateTo
                                ]
                            }).addStyleClass("hcmHiringFilterField"),
                            oApplyButton,
                            oClearButton
                        ]
                    }).addStyleClass("hcmHiringFilterGroup"),
                    oAllHistory
                ]
            }).addStyleClass("hcmHiringFilterBar");

            var oContainer = new VBox({
                width: "100%",
                items: [
                    oHeader,
                    oFilterBar,
                    oMessage,
                    oTable
                ]
            }).addStyleClass("hcmActiveEmployeeDetail");

            readHiring(oModel)
                .then(function (aResults) {
                    aAllHiring = aResults;
                    oTable.setBusy(false);
                    applyFilter();
                })
                .catch(function () {
                    oCount.setText("Erro ao carregar");
                    oCount.setState("Error");
                    showError("Não foi possível carregar as movimentações.");
                    oTable.setBusy(false);
                });

            return oContainer;
        }
    };
});