sap.ui.define([], function () {
    "use strict";

    /**
     * Serviço de consulta do KPI de admissões e reingressos.
     *
     * Período utilizado:
     * 01/01 do ano da referência até a data selecionada.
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

                var oDateFrom = new Date(
                    oReferenceDate.getFullYear(),
                    0,
                    1
                );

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

                var sDateFrom = formatDate(oDateFrom);
                var sDateTo = formatDate(oReferenceDate);

                var sPath =
                    "/EmployeeHiringKPI(" +
                    "p_DateFrom=datetime'" +
                    sDateFrom +
                    "T00%3A00%3A00'," +
                    "p_DateTo=datetime'" +
                    sDateTo +
                    "T00%3A00%3A00'" +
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

                        var iTotalHiringCount =
                            Number(oResult.TotalHiringCount);

                        var iAdmissionCount =
                            Number(oResult.AdmissionCount);

                        var iReentryCount =
                            Number(oResult.ReentryCount);

                        if (
                            !Number.isFinite(iTotalHiringCount) ||
                            !Number.isFinite(iAdmissionCount) ||
                            !Number.isFinite(iReentryCount)
                        ) {
                            reject(new Error(
                                "O serviço retornou valores inválidos para o KPI de admissões."
                            ));
                            return;
                        }

                        resolve({
                            dateFrom: sDateFrom,
                            dateTo: sDateTo,
                            totalHiringCount: iTotalHiringCount,
                            admissionCount: iAdmissionCount,
                            reentryCount: iReentryCount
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
