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
    "sap/m/OverflowToolbar",
    "sap/m/ToolbarSpacer",
    "sap/ui/model/json/JSONModel",
    "sap/m/CheckBox"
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
    OverflowToolbar,
    ToolbarSpacer,
    JSONModel,
    CheckBox
) {
    "use strict";

    var iDays = 60;
    var iAllFutureDays = 36500;

    function formatDate(vDate) {
        if (!vDate) {
            return "--/--/----";
        }

        var oDate;

        if (vDate instanceof Date) {
            oDate = vDate;
        } else if (typeof vDate === "string" && vDate.indexOf("/Date(") === 0) {
            var aTimestamp = vDate.match(/\/Date\((-?\d+)\)\//);
            if (!aTimestamp) {
                return "--/--/----";
            }
            oDate = new Date(Number(aTimestamp[1]));
        } else if (typeof vDate === "string") {
            var aParts = vDate.split("-");
            if (aParts.length !== 3) {
                return "--/--/----";
            }
            return aParts[2] + "/" + aParts[1] + "/" + aParts[0];
        } else {
            return "--/--/----";
        }

        if (isNaN(oDate.getTime())) {
            return "--/--/----";
        }

        var sDay = String(oDate.getUTCDate()).padStart(2, "0");
        var sMonth = String(oDate.getUTCMonth() + 1).padStart(2, "0");
        var sYear = oDate.getUTCFullYear();

        return sDay + "/" + sMonth + "/" + sYear;
    }

    function getDateTimestamp(vDate) {
        if (!vDate) {
            return null;
        }

        var oDate;

        if (vDate instanceof Date) {
            oDate = vDate;
        } else if (typeof vDate === "string" && vDate.indexOf("/Date(") === 0) {
            var aTimestamp = vDate.match(/\/Date\((-?\d+)\)\//);
            if (!aTimestamp) {
                return null;
            }
            oDate = new Date(Number(aTimestamp[1]));
        } else {
            return null;
        }

        if (isNaN(oDate.getTime())) {
            return null;
        }

        return Date.UTC(
            oDate.getUTCFullYear(),
            oDate.getUTCMonth(),
            oDate.getUTCDate()
        );
    }

    function formatQuantity(vValue) {
        if (vValue === null || vValue === undefined || vValue === "") {
            return "0";
        }

        var fValue = Number(vValue);

        if (!Number.isFinite(fValue)) {
            return "0";
        }

        return fValue.toLocaleString("pt-BR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    function calculateBalance(vQuotaAmount, vDeductedAmount) {
        var fQuotaAmount = Number(vQuotaAmount) || 0;
        var fDeductedAmount = Number(vDeductedAmount) || 0;
        return fQuotaAmount - fDeductedAmount;
    }

    function calculateRemainingDays(vEndDate, oReferenceDate) {
        var iEndTimestamp = getDateTimestamp(vEndDate);

        if (iEndTimestamp === null ||
            !(oReferenceDate instanceof Date) ||
            isNaN(oReferenceDate.getTime())) {
            return "-";
        }

        var iReferenceTimestamp = Date.UTC(
            oReferenceDate.getFullYear(),
            oReferenceDate.getMonth(),
            oReferenceDate.getDate()
        );

        var iDifference = iEndTimestamp - iReferenceTimestamp;
        return Math.round(iDifference / (1000 * 60 * 60 * 24));
    }

    function getExpiryVisuals(sStatus) {
        if (sStatus === "Crítico") {
            return {
                state: "Error",
                icon: "sap-icon://message-error"
            };
        }

        if (sStatus === "Atenção") {
            return {
                state: "Warning",
                icon: "sap-icon://message-warning"
            };
        }

        return {
            state: "Success",
            icon: "sap-icon://message-success"
        };
    }

    function createText(sPath, sAlign) {
        return new Text({
            text: sPath,
            wrapping: false,
            textAlign: sAlign || "Begin"
        });
    }

    function createTable(oDataModel, oCountStatus) {
        var oTable = new Table({
            width: "100%",
            growing: true,
            growingThreshold: 20,
            growingScrollToLoad: true,
            sticky: ["ColumnHeaders", "HeaderToolbar"],
            inset: false,
            noDataText: "Nenhuma cota encontrada para os critérios selecionados.",
            headerToolbar: new OverflowToolbar({
                content: [
                    new Title({
                        text: "Cotas encontradas",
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
                    width: "13rem",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Tipo de cota" })
                }),
                new Column({
                    width: "10rem",
                    hAlign: "End",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Saldo disponível" })
                }),
                new Column({
                    width: "8rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Vencimento" })
                }),
                new Column({
                    width: "6.5rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Restante" })
                }),
                new Column({
                    width: "8rem",
                    hAlign: "Center",
                    minScreenWidth: "Tablet",
                    demandPopin: true,
                    popinDisplay: "Inline",
                    header: new Text({ text: "Situação" })
                })
            ],
            items: {
                path: "quotaExpiry>/Quotas",
                template: new ColumnListItem({
                    vAlign: "Middle",
                    cells: [
                        new ObjectIdentifier({
                            title: "{quotaExpiry>EmployeeFullName}",
                            text: "Matrícula: {quotaExpiry>Employee}"
                        }),
                        new ObjectIdentifier({
                            title: "{quotaExpiry>QuotaTypeDescription}",
                            text: "Cota: {quotaExpiry>QuotaNumber}"
                        }),
                        new VBox({
                            alignItems: "End",
                            items: [
                                new ObjectStatus({
                                    text: "{quotaExpiry>BalanceDisplay} d",
                                    state: "Success"
                                }),
                                new Text({
                                    text: "{quotaExpiry>QuotaUsageSummary}"
                                }).addStyleClass("hcmHiringPeriod")
                            ]
                        }),
                        createText("{quotaExpiry>DeductionEndDateDisplay}", "Center"),
                        createText("{quotaExpiry>RemainingDaysText}", "Center"),
                        new ObjectStatus({
                            text: "{quotaExpiry>ExpiryStatus}",
                            state: "{quotaExpiry>ExpiryState}",
                            icon: "{quotaExpiry>ExpiryIcon}",
                            inverted: true
                        })
                    ]
                })
            }
        });

        oTable.setModel(oDataModel, "quotaExpiry");
        oTable.addStyleClass("hcmActiveEmployeeTable");

        return oTable;
    }

    function readQuotas(oModel, oReferenceDate, bAllHistory) {
        return new Promise(function (resolve, reject) {
            if (!oModel) {
                reject(new Error("Modelo OData não disponível."));
                return;
            }

            if (!(oReferenceDate instanceof Date) || isNaN(oReferenceDate.getTime())) {
                reject(new Error("Data de referência inválida."));
                return;
            }

            function formatParameterDate(oDate) {
                var sYear = oDate.getFullYear();
                var sMonth = String(oDate.getMonth() + 1).padStart(2, "0");
                var sDay = String(oDate.getDate()).padStart(2, "0");
                return sYear + "-" + sMonth + "-" + sDay;
            }

            var sReferenceDate = formatParameterDate(oReferenceDate);
            var iQueryDays = bAllHistory ? iAllFutureDays : iDays;

            var sPath =
                "/AbsenceQuotaExpiry(" +
                "p_KeyDate=datetime'" + sReferenceDate + "T00%3A00%3A00'," +
                "p_Days=" + iQueryDays +
                ")/Set";

            oModel.read(sPath, {
                success: function (oData) {
                    var aResults = oData.results || [];

                    var aQuotas = aResults.map(function (oQuota) {
                        var fBalance = calculateBalance(oQuota.QuotaAmount, oQuota.DeductedAmount);
                        var iRemainingDays = calculateRemainingDays(oQuota.DeductionEndDate, oReferenceDate);
                        var sQuotaFormatted = formatQuantity(oQuota.QuotaAmount);
                        var sDeductedFormatted = formatQuantity(oQuota.DeductedAmount);
                        var oVisual = getExpiryVisuals(oQuota.ExpiryStatus);

                        var sRemainingText = "-";
                        if (iRemainingDays !== "-") {
                            sRemainingText = iRemainingDays + (Math.abs(iRemainingDays) === 1 ? " dia" : " dias");
                        }

                        return Object.assign({}, oQuota, {
                            QuotaAmountDisplay: sQuotaFormatted,
                            DeductedAmountDisplay: sDeductedFormatted,
                            BalanceDisplay: formatQuantity(fBalance),
                            QuotaUsageSummary: "Conc.: " + sQuotaFormatted + " | Util.: " + sDeductedFormatted,
                            DeductionStartDateDisplay: formatDate(oQuota.DeductionStartDate),
                            DeductionEndDateDisplay: formatDate(oQuota.DeductionEndDate),
                            RemainingDaysDisplay: iRemainingDays === "-" ? "-" : String(iRemainingDays),
                            RemainingDaysText: sRemainingText,
                            ExpiryState: oVisual.state,
                            ExpiryIcon: oVisual.icon
                        });
                    });

                    aQuotas.sort(function (a, b) {
                        var iDateA = getDateTimestamp(a.DeductionEndDate) || 0;
                        var iDateB = getDateTimestamp(b.DeductionEndDate) || 0;
                        return iDateA - iDateB;
                    });

                    resolve(aQuotas);
                },
                error: function (oError) {
                    reject(oError);
                }
            });
        });
    }

    function create(oModel, oReferenceDate) {
        var oDataModel = new JSONModel({
            Quotas: [],
            Count: 0
        });

        var oMessageStrip = new MessageStrip({
            text: "",
            type: "Error",
            showIcon: true,
            showCloseButton: true,
            visible: false
        }).addStyleClass("sapUiSmallMarginBottom");

        var oTitle = new Title({
            text: "Vencimento de cotas",
            level: "H4"
        }).addStyleClass("hcmHiringTitle");

        var oPeriodText = new Text({
            text: "Cotas com vencimento nos próximos 60 dias",
            wrapping: true
        }).addStyleClass("hcmHiringPeriod");

        var oCountStatus = new ObjectStatus({
            text: "Carregando...",
            state: "Information",
            inverted: true
        });

        var oHeader = new VBox({
            width: "100%",
            items: [oTitle, oPeriodText]
        }).addStyleClass("hcmHiringHeader");

        var oHistoryCheckBox = new CheckBox({
            text: "Mostrar todas as cotas com saldo disponível e vencimento futuro",
            selected: false,
            select: function (oEvent) {
                var bAllHistory = oEvent.getParameter("selected");
                loadData(bAllHistory);
            }
        });

        var oFilterBar = new HBox({
            width: "100%",
            wrap: "Wrap",
            alignItems: "Center",
            justifyContent: "SpaceBetween",
            items: [oHistoryCheckBox]
        }).addStyleClass("hcmHiringFilterBar");

        var oTable = createTable(oDataModel, oCountStatus);

        var oContainer = new VBox({
            width: "100%",
            items: [
                oHeader,
                oFilterBar,
                oMessageStrip,
                oTable
            ]
        }).addStyleClass("hcmActiveEmployeeDetail");

        oContainer.setModel(oDataModel, "quotaExpiry");

        function loadData(bAllHistory) {
            oTable.setBusy(true);
            oMessageStrip.setVisible(false);

            oPeriodText.setText(
                bAllHistory
                    ? "Exibindo cotas com saldo disponível e vencimento futuro a partir de " +
                      formatDate(oReferenceDate)
                    : "Cotas com vencimento nos próximos 60 dias"
            );

            readQuotas(oModel, oReferenceDate, bAllHistory)
                .then(function (aQuotas) {
                    oDataModel.setProperty("/Quotas", aQuotas);
                    oDataModel.setProperty("/Count", aQuotas.length);

                    oCountStatus.setText(
                        aQuotas.length + (aQuotas.length === 1 ? " cota" : " cotas")
                    );

                    var bHasCritical = aQuotas.some(function (q) { return q.ExpiryStatus === "Crítico"; });
                    var bHasWarning = aQuotas.some(function (q) { return q.ExpiryStatus === "Atenção"; });

                    if (aQuotas.length === 0) {
                        oCountStatus.setState("None");
                        oMessageStrip.setType("Information");
                        oMessageStrip.setText(
                            bAllHistory
                                ? "Não existem cotas com saldo disponível e vencimento futuro no período consultado."
                                : "Não existem cotas com saldo disponível e vencimento nos próximos 60 dias."
                        );
                        oMessageStrip.setVisible(true);
                    } else if (bHasCritical) {
                        oCountStatus.setState("Error");
                    } else if (bHasWarning) {
                        oCountStatus.setState("Warning");
                    } else {
                        oCountStatus.setState("Success");
                    }
                })
                .catch(function (oError) {
                    var sMessage = "Não foi possível consultar as cotas próximas do vencimento.";

                    if (oError && oError.responseText) {
                        try {
                            var oResponse = JSON.parse(oError.responseText);
                            sMessage = oResponse.error.message.value || sMessage;
                        } catch (e) {
                            // Mantém a mensagem padrão.
                        }
                    }

                    oCountStatus.setText("Erro ao carregar");
                    oCountStatus.setState("Error");
                    oMessageStrip.setType("Error");
                    oMessageStrip.setText(sMessage);
                    oMessageStrip.setVisible(true);
                })
                .finally(function () {
                    oTable.setBusy(false);
                });
        }

        loadData(false);

        return oContainer;
    }

    return {
        create: create,
        read: readQuotas
    };
});