sap.ui.define([
    "sap/m/MessageBox",
    "../formatter/DossierFormatter"
], function (
    MessageBox,
    DossierFormatter
) {
    "use strict";

    // =====================================================
    // CARREGAR OS DADOS COMPLETOS DE UM COLABORADOR
    // =====================================================

    function loadEmployee(oModel, sEmployee) {

        return new Promise(function (resolve) {

            var sEntityPath;

            try {

                sEntityPath = "/" + oModel.createKey(
                    "EmployeeOverview",
                    {
                        Employee: sEmployee
                    }
                );

            } catch (oError) {

                resolve({
                    employee: sEmployee,
                    error: true
                });

                return;
            }

            oModel.read(sEntityPath, {

                urlParameters: {
                    "$expand": [
                        "to_Address",
                        "to_OrgHistory",
                        "to_Hiring",
                        "to_Absences",
                        "to_AbsenceQuotas"
                    ].join(",")
                },

                success: function (oData) {

                    resolve({
                        employee: sEmployee,
                        data: oData,
                        error: !oData
                    });

                },

                error: function () {

                    resolve({
                        employee: sEmployee,
                        error: true
                    });

                }

            });
        });
    }

    // =====================================================
    // GERAR DOSSIÊS DOS COLABORADORES SELECIONADOS
    // =====================================================

    function execute(oController) {

        var oTable = oController.byId(
            "employeeTableDesktop"
        );

        var oView = oController.getView();

        var oModel = oView.getModel();

        if (!oTable || !oModel) {

            MessageBox.error(
                "Não foi possível acessar a tabela ou o serviço OData."
            );

            return;
        }

        var aSelectedIndices = oTable.getSelectedIndices();

        if (!aSelectedIndices.length) {

            MessageBox.information(
                "Selecione pelo menos um colaborador."
            );

            return;
        }

        // =================================================
        // IDENTIFICAR AS MATRÍCULAS SELECIONADAS
        // =================================================

        var aEmployees = [];
        var aMissingContexts = [];

        aSelectedIndices.forEach(function (iIndex) {

            var oContext = oTable.getContextByIndex(iIndex);

            if (!oContext) {

                aMissingContexts.push(iIndex);

                return;
            }

            var sEmployee = oContext.getProperty("Employee");

            if (!sEmployee) {

                aMissingContexts.push(iIndex);

                return;
            }

            aEmployees.push(sEmployee);

        });

        if (aMissingContexts.length) {

            MessageBox.error(
                "Não foi possível identificar todos os colaboradores " +
                "selecionados. Atualize a tabela e tente novamente."
            );

            return;
        }

        if (!aEmployees.length) {

            MessageBox.error(
                "Não foram encontrados colaboradores válidos na seleção."
            );

            return;
        }

        // =================================================
        // CARREGAR TODOS OS DOSSIÊS
        // =================================================

        oView.setBusy(true);

        Promise.all(
            aEmployees.map(function (sEmployee) {
                return loadEmployee(oModel, sEmployee);
            })
        ).then(function (aResults) {

            oView.setBusy(false);

            var aFailures = aResults.filter(function (oResult) {
                return oResult.error;
            });

            if (aFailures.length) {

                var sFailedEmployees = aFailures.map(function (oResult) {
                    return oResult.employee;
                }).join(", ");

                MessageBox.error(
                    "Não foi possível carregar todos os dossiês.\n\n" +
                    "Matrículas com erro: " + sFailedEmployees +
                    "\n\nNenhum PDF foi gerado. Tente novamente."
                );

                return;
            }

            var aDossierData = aResults.map(function (oResult) {
                return oResult.data;
            });

            // =================================================
            // GERAR UM ÚNICO PDF COM TODOS OS DOSSIÊS
            // =================================================

            try {

                DossierFormatter.print(aDossierData);

            } catch (oError) {

                MessageBox.error(
                    "Não foi possível gerar os dossiês: " +
                    (oError.message || "Erro inesperado.")
                );

            }

        }).catch(function () {

            oView.setBusy(false);

            MessageBox.error(
                "Ocorreu um erro inesperado ao carregar os dossiês."
            );

        });
    }

    return {
        execute: execute
    };

});
