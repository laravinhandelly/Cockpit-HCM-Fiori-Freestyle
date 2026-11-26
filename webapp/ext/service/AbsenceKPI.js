
sap.ui.define([], function () {
    "use strict";

    /**
     * Serviço de consulta do KPI de ausências.
     *
     * Período:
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

                // Primeiro dia do ano.
                var oDateFrom = new Date(
                    oReferenceDate.getFullYear(),
                    0,
                    1
                );

                var sDateFrom = formatDate(oDateFrom);
                var sDateTo = formatDate(oReferenceDate);

                // Consulta o KPI parametrizado.
                var sPath =
                    "/EmployeeAbsenceKPI(" +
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

                        var iTotalAbsenceCount =
                            Number(aResults[0].TotalAbsenceCount);

                        if (!Number.isFinite(iTotalAbsenceCount)) {
                            reject(new Error(
                                "O serviço retornou um valor inválido para o KPI de ausências."
                            ));
                            return;
                        }

                        resolve({
                            dateFrom: sDateFrom,
                            dateTo: sDateTo,
                            totalAbsenceCount: iTotalAbsenceCount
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
