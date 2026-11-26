sap.ui.define([
    "sap/m/VBox",
    "sap/m/HBox",
    "sap/m/Title",
    "sap/m/Text",
    "sap/m/ObjectStatus",
    "sap/m/ObjectIdentifier",
    "sap/m/ObjectNumber",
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
    ObjectNumber,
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

    function formatAbsenceDate(oValue) {
        var iTimestamp = getDateTimestamp(oValue);

        if (iTimestamp === null) {
            return "";
        }

        return formatDate(new Date(iTimestamp));
    }

    function toUtcTimestamp(oDate) {
        return Date.UTC(
            oDate.getFullYear(),
            oDate.getMonth(),
            oDate.getDate()
        );
    }

    function formatQuantity(vValue) {
        if (vValue === null || vValue === undefined || vValue === "") {
            return "";
        }

        var fValue = Number(vValue);

        if (isNaN(fValue)) {
            return "";
        }

        return fValue.toLocaleString("pt-BR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    function resolveAbsenceVisuals(sDescription) {
        var sDesc = (sDescription || "").toLowerCase();

        if (sDesc.indexOf("férias") !== -1 || sDesc.indexOf("ferias") !== -1) {
            return {
                state: "Success",
                icon: "sap-icon://general-leave-request"
            };
        }

        if (sDesc.indexOf("doença") !== -1 || sDesc.indexOf("doenca") !== -1 ||
            sDesc.indexOf("médic") !== -1 || sDesc.indexOf("medic") !== -1 ||
            sDesc.indexOf("atestado") !== -1 || sDesc.indexOf("acidente") !== -1) {
            return {
                state: "Warning",
                icon: "sap-icon://clinical-order"
            };
        }

        return {
            state: "Information",
            icon: "sap-icon://calendar"
        };
    }

    function createText(sPath) {
        return new Text({
            text: "{absences>" + sPath + "}",
            wrapping: false,
            tooltip: "{absences>" + sPath + "}"
        });
    }

    function createTable(oCountStatus) {
        var oTable = new Table({
            width: "100%",
            growing: true,
            growingThreshold: 20,
            growingScrollToLoad: true,
            sticky: ["ColumnHeaders", "HeaderToolbar"],
            noDataText: "Nenhum afastamento encontrado no período selecionado.",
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
                    width: "12rem",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Tipo de afastamento" })
                }),
                new Column({
                    width: "14rem",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Período" })
                }),
                new Column({
                    width: "9rem",
                    hAlign: "End",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Duração" })
                })
            ],
            items: {
                path: "absences>/Absences",
                template: new ColumnListItem({
                    vAlign: "Middle",
                    cells: [
                        new ObjectIdentifier({
                            title: "{absences>EmployeeFullName}",
                            text: "Matrícula: {absences>Employee}"
                        }),
                        new ObjectStatus({
                            text: "{absences>AbsenceTypeDescription}",
                            state: "{absences>AbsenceState}",
                            icon: "{absences>AbsenceIcon}"
                        }),
                        createText("PeriodDisplay"),
                        new ObjectNumber({
                            number: "{absences>AbsenceDaysDisplay}",
                            unit: "{absences>DurationUnitDisplay}",
                            emphasized: false
                        })
                    ]
                })
            }
        });

        oTable.addStyleClass("hcmActiveEmployeeTable");

        return oTable;
    }

    function readAbsences(oModel) {
        return new Promise(function (resolve, reject) {
            if (!oModel) {
                reject(new Error("Modelo OData não disponível."));
                return;
            }

            oModel.read("/EmployeeAbsences", {
                success: function (oData) {
                    var aResults = (oData.results || []).map(function (oAbsence) {
                        var sValidFrom = formatAbsenceDate(oAbsence.ValidFrom);
                        var sValidTo = formatAbsenceDate(oAbsence.ValidTo);
                        var sDays = formatQuantity(oAbsence.AbsenceDays);
                        var sHours = formatQuantity(oAbsence.AbsenceHours);
                        var oVisual = resolveAbsenceVisuals(oAbsence.AbsenceTypeDescription);

                        return Object.assign({}, oAbsence, {
                            PeriodDisplay: sValidFrom && sValidTo
                                ? sValidFrom + " a " + sValidTo
                                : (sValidFrom || sValidTo),
                            AbsenceDaysDisplay: sDays,
                            DurationUnitDisplay: sHours ? "d (" + sHours + " h)" : "d",
                            AbsenceState: oVisual.state,
                            AbsenceIcon: oVisual.icon
                        });
                    });

                    aResults.sort(function (a, b) {
                        return getDateTimestamp(b.ValidFrom) -
                            getDateTimestamp(a.ValidFrom);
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

            var aAllAbsences = [];

            var oJsonModel = new JSONModel({
                Absences: []
            });

            // Cabeçalho
            var oTitle = new Title({
                text: "Afastamentos e férias",
                level: "H4"
            }).addStyleClass("hcmHiringTitle");

            var oPeriod = new Text({
                text: ""
            }).addStyleClass("hcmHiringPeriod");

            var oCount = new ObjectStatus({
                text: "Carregando...",
                state: "Information",
                inverted: true
            });

            var oHeader = new VBox({
                width: "100%",
                items: [
                    oTitle,
                    oPeriod
                ]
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

            oTable.setModel(oJsonModel, "absences");
            oTable.setBusy(true);

            function showError(sMessage) {
                oMessage.setText(sMessage);
                oMessage.setType("Error");
                oMessage.setVisible(true);
            }

            // Aplicação dos filtros
            function applyFilter() {
                oMessage.setVisible(false);

                var bAllHistory = oAllHistory.getSelected();
                var aFilteredAbsences;

                if (bAllHistory) {
                    aFilteredAbsences = aAllAbsences.slice();
                    oPeriod.setText("Período exibido: Todo o histórico disponível");
                } else {
                    var oFrom = oDateFrom.getDateValue();
                    var oTo = oDateTo.getDateValue();

                    if (
                        !oFrom ||
                        !oTo ||
                        isNaN(oFrom.getTime()) ||
                        isNaN(oTo.getTime())
                    ) {
                        showError("Informe uma data inicial e uma data final válidas.");
                        return;
                    }

                    var iFrom = toUtcTimestamp(oFrom);
                    var iToExclusive = Date.UTC(
                        oTo.getFullYear(),
                        oTo.getMonth(),
                        oTo.getDate() + 1
                    );

                    if (iFrom >= iToExclusive) {
                        showError("A data inicial não pode ser posterior à data final.");
                        return;
                    }

                    aFilteredAbsences = aAllAbsences.filter(function (oAbsence) {
                        var iAbsenceDate = getDateTimestamp(oAbsence.ValidFrom);
                        return iAbsenceDate !== null &&
                            iAbsenceDate >= iFrom &&
                            iAbsenceDate < iToExclusive;
                    });

                    oPeriod.setText(
                        "Período exibido: " +
                        formatDate(new Date(iFrom)) +
                        " a " +
                        formatDate(new Date(iToExclusive - 86400000))
                    );
                }

                oJsonModel.setProperty("/Absences", aFilteredAbsences);

                oCount.setText(
                    aFilteredAbsences.length +
                    (
                        aFilteredAbsences.length === 1
                            ? " afastamento"
                            : " afastamentos"
                    )
                );

                oCount.setState(
                    aFilteredAbsences.length > 0
                        ? "Success"
                        : "None"
                );
            }

            // Botão Filtrar
            var oApplyButton = new Button({
                text: "Filtrar",
                type: "Emphasized",
                icon: "sap-icon://filter",
                press: applyFilter
            });

            // Botão Redefinir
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

            // Histórico completo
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

            // Barra de filtros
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
                                    new Label({
                                        text: "Data inicial",
                                        labelFor: oDateFrom
                                    }),
                                    oDateFrom
                                ]
                            }).addStyleClass("hcmHiringFilterField"),
                            new VBox({
                                items: [
                                    new Label({
                                        text: "Data final",
                                        labelFor: oDateTo
                                    }),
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

            // Container principal
            var oContainer = new VBox({
                width: "100%",
                items: [
                    oHeader,
                    oFilterBar,
                    oMessage,
                    oTable
                ]
            }).addStyleClass("hcmActiveEmployeeDetail");

            // Carregamento dos afastamentos
            readAbsences(oModel)
                .then(function (aResults) {
                    aAllAbsences = aResults;
                    oTable.setBusy(false);
                    applyFilter();
                })
                .catch(function () {
                    oCount.setText("Erro ao carregar");
                    oCount.setState("Error");
                    showError("Não foi possível carregar os afastamentos.");
                    oTable.setBusy(false);
                });

            return oContainer;
        }
    };
});