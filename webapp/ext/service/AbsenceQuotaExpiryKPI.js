
sap.ui.define([], function () {
    "use strict";

    /**
     * Serviço de consulta do KPI de cotas próximas do vencimento.
     *
     * Período:
     * Data de referência até os próximos 60 dias.
     */
    return {
        read: function (oModel, oReferenceDate) {

            return new Promise(function (resolve, reject) {

                if (!oModel) {
                    reject(new Error("Modelo OData não disponível."));
                    return;
                }

                if (!(oReferenceDate instanceof Date) ||
                    isNaN(oReferenceDate.getTime())) {
                    reject(new Error("Data de referência inválida."));
                    return;
                }

                var iDays = 60;

                function formatDate(oDate) {
                    var sYear = oDate.getFullYear();

                    var sMonth = String(
                        oDate.getMonth() + 1
                    ).padStart(2, "0");

                    var sDay = String(
                        oDate.getDate()
                    ).padStart(2, "0");

                    return sYear + "-" + sMonth + "-" + sDay;
                }

                // Calcula o último dia da janela de 60 dias.
                var oDateTo = new Date(oReferenceDate.getTime());

                oDateTo.setDate(
                    oDateTo.getDate() + iDays
                );

                var sReferenceDate = formatDate(oReferenceDate);
                var sDateTo = formatDate(oDateTo);

                // Consulta o KPI parametrizado.
                var sPath =
                    "/AbsenceQuotaExpiryKPI(" +
                    "p_KeyDate=datetime'" +
                    sReferenceDate +
                    "T00%3A00%3A00'," +
                    "p_Days=" +
                    iDays +
                    ")/Set";

                oModel.read(sPath, {
                    success: function (oData) {

                        var aResults = oData.results || [];

                        if (aResults.length === 0) {
                            reject(new Error(
                                "O serviço não retornou dados para o período informado."
                            ));
                            return;
                        }

                        var oResult = aResults[0];

                        var iTotalExpiringQuotas =
                            Number(oResult.TotalExpiringQuotas);

                        var iCriticalQuotaCount =
                            Number(oResult.CriticalQuotaCount);

                        var iAttentionQuotaCount =
                            Number(oResult.AttentionQuotaCount);

                        if (
                            !Number.isFinite(iTotalExpiringQuotas) ||
                            !Number.isFinite(iCriticalQuotaCount) ||
                            !Number.isFinite(iAttentionQuotaCount)
                        ) {
                            reject(new Error(
                                "O serviço retornou valores inválidos para o KPI de cotas."
                            ));
                            return;
                        }

                        resolve({
                            dateFrom: sReferenceDate,
                            dateTo: sDateTo,
                            days: iDays,
                            totalExpiringQuotas: iTotalExpiringQuotas,
                            criticalQuotaCount: iCriticalQuotaCount,
                            attentionQuotaCount: iAttentionQuotaCount
                        });
                    },

                    error: function (oError) {
                        reject(oError);
                    }
                });
            });
        }
    };
});
