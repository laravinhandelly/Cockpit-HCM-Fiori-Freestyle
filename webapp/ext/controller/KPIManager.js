sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/service/ActiveEmployeeKPI",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/service/HiringKPI",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/service/AbsenceKPI",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/service/AbsenceQuotaExpiryKPI"
], function (
    JSONModel,
    MessageToast,
    ActiveEmployeeKPI,
    HiringKPI,
    AbsenceKPI,
    AbsenceQuotaExpiryKPI
) {
    "use strict";

    function getODataModel(oController) {
        return oController.getOwnerComponent().getModel();
    }

    function getKPIModel(oController) {
        return oController.getView().getModel("hcmKPI");
    }

    function handleError(sMessage, oError) {
        console.error(sMessage, oError);
    }

    return {

        initialize: function (oController) {

            var oKPIModel = new JSONModel({
                activeEmployeeCount: "—",
                totalHiringCount: "—",
                admissionCount: "—",
                reentryCount: "—",
                totalAbsenceCount: "—",
                totalExpiringQuotas: "—",
                criticalQuotaCount: "—",
                attentionQuotaCount: "—"
            });

            oController.getView().setModel(oKPIModel, "hcmKPI");

            var oReferenceDate = new Date();

            oController.byId("referenceDate").setDateValue(
                oReferenceDate
            );

            this.loadAll(oController, oReferenceDate);
        },

        loadAll: function (oController, oReferenceDate) {

            this.loadActiveEmployee(oController, oReferenceDate);
            this.loadHiring(oController, oReferenceDate);
            this.loadAbsence(oController, oReferenceDate);
            this.loadAbsenceQuotaExpiry(oController, oReferenceDate);
        },

        loadActiveEmployee: function (oController, oReferenceDate) {

            var oODataModel = getODataModel(oController);
            var oKPIModel = getKPIModel(oController);

            ActiveEmployeeKPI.read(
                oODataModel,
                oReferenceDate
            ).then(function (oResult) {

                oKPIModel.setProperty(
                    "/activeEmployeeCount",
                    String(oResult.activeEmployeeCount)
                );

            }).catch(function (oError) {

                oKPIModel.setProperty(
                    "/activeEmployeeCount",
                    "—"
                );

                handleError(
                    "Erro ao consultar KPI de colaboradores ativos:",
                    oError
                );

                MessageToast.show(
                    "Não foi possível carregar o KPI de colaboradores ativos."
                );
            });
        },

        loadHiring: function (oController, oReferenceDate) {

            var oODataModel = getODataModel(oController);
            var oKPIModel = getKPIModel(oController);

            HiringKPI.read(
                oODataModel,
                oReferenceDate
            ).then(function (oResult) {

                oKPIModel.setProperty(
                    "/totalHiringCount",
                    String(oResult.totalHiringCount)
                );

                oKPIModel.setProperty(
                    "/admissionCount",
                    String(oResult.admissionCount)
                );

                oKPIModel.setProperty(
                    "/reentryCount",
                    String(oResult.reentryCount)
                );

            }).catch(function (oError) {

                oKPIModel.setProperty("/totalHiringCount", "—");
                oKPIModel.setProperty("/admissionCount", "—");
                oKPIModel.setProperty("/reentryCount", "—");

                handleError(
                    "Erro ao consultar KPI de admissões e reingressos:",
                    oError
                );

                MessageToast.show(
                    "Não foi possível carregar o KPI de admissões e reingressos."
                );
            });
        },

        loadAbsence: function (oController, oReferenceDate) {

            var oODataModel = getODataModel(oController);
            var oKPIModel = getKPIModel(oController);

            AbsenceKPI.read(
                oODataModel,
                oReferenceDate
            ).then(function (oResult) {

                oKPIModel.setProperty(
                    "/totalAbsenceCount",
                    String(oResult.totalAbsenceCount)
                );

            }).catch(function (oError) {

                oKPIModel.setProperty(
                    "/totalAbsenceCount",
                    "—"
                );

                handleError(
                    "Erro ao consultar KPI de ausências:",
                    oError
                );

                MessageToast.show(
                    "Não foi possível carregar o KPI de ausências."
                );
            });
        },

        loadAbsenceQuotaExpiry: function (oController, oReferenceDate) {

            var oODataModel = getODataModel(oController);
            var oKPIModel = getKPIModel(oController);

            AbsenceQuotaExpiryKPI.read(
                oODataModel,
                oReferenceDate
            ).then(function (oResult) {

                oKPIModel.setProperty(
                    "/totalExpiringQuotas",
                    String(oResult.totalExpiringQuotas)
                );

                oKPIModel.setProperty(
                    "/criticalQuotaCount",
                    String(oResult.criticalQuotaCount)
                );

                oKPIModel.setProperty(
                    "/attentionQuotaCount",
                    String(oResult.attentionQuotaCount)
                );

            }).catch(function (oError) {

                oKPIModel.setProperty(
                    "/totalExpiringQuotas",
                    "—"
                );

                oKPIModel.setProperty(
                    "/criticalQuotaCount",
                    "—"
                );

                oKPIModel.setProperty(
                    "/attentionQuotaCount",
                    "—"
                );

                handleError(
                    "Erro ao consultar KPI de cotas próximas do vencimento:",
                    oError
                );

                MessageToast.show(
                    "Não foi possível carregar o KPI de cotas próximas do vencimento."
                );
            });
        },

        onReferenceDateChange: function (oController, oEvent) {

            var oDatePicker = oEvent.getSource();
            var oReferenceDate = oDatePicker.getDateValue();

            if (!oReferenceDate) {
                MessageToast.show(
                    "Informe uma data de referência válida."
                );
                return;
            }

            this.loadAll(oController, oReferenceDate);
        }
    };
});
