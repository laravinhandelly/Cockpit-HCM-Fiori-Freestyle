sap.ui.define([], function () {
    "use strict";

    /**
     * Serviço responsável pela consulta do KPI
     * de colaboradores ativos.
     *
     * Entidade de parâmetros: EmployeeActiveKPI
     * Navegação: Set
     * Campo de retorno: ActiveEmployeeCount
     */
    return {

        read: function (oModel, oReferenceDate) {

            return new Promise(function (resolve, reject) {

                if (!oModel) {
                    reject(new Error(
                        "Modelo OData não disponível."
                    ));
                    return;
                }

                if (!(oReferenceDate instanceof Date) ||
                    isNaN(oReferenceDate.getTime())) {
                    reject(new Error(
                        "Data de referência inválida."
                    ));
                    return;
                }

                // Formata a data no calendário local,
                // evitando conversões inesperadas de fuso horário.
                var sYear = oReferenceDate.getFullYear();
                var sMonth = String(
                    oReferenceDate.getMonth() + 1
                ).padStart(2, "0");
                var sDay = String(
                    oReferenceDate.getDate()
                ).padStart(2, "0");

                var sDate = sYear + "-" + sMonth + "-" + sDay;

                // Consulta a entidade parametrizada e navega
                // para o conjunto de resultados.
                var sPath =
                    "/EmployeeActiveKPI(p_KeyDate=datetime'" +
                    sDate +
                    "T00%3A00%3A00')/Set";

                oModel.read(sPath, {

                    success: function (oData) {

                        var aResults = oData.results || [];

                        if (aResults.length === 0) {
                            reject(new Error(
                                "O serviço não retornou dados para a data informada."
                            ));
                            return;
                        }

                        var iActiveCount = Number(
                            aResults[0].ActiveEmployeeCount
                        );

                        if (!Number.isFinite(iActiveCount)) {
                            reject(new Error(
                                "O serviço retornou um valor inválido para o KPI."
                            ));
                            return;
                        }

                        resolve({
                            referenceDate: sDate,
                            activeEmployeeCount: iActiveCount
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
