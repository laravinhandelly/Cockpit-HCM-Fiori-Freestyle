
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "../formatter/DossierFormatter"
], function (
    Controller,
    MessageBox,
    DossierFormatter
) {
    "use strict";

    return Controller.extend(
        "com.moovilms.hcmcockpit.freestyle.zui5hcmcockpitfreestyle.ext.controller.EmployeeObjectPage",
        {

            // =====================================================
            // INICIALIZAÇÃO
            // =====================================================

            onInit: function () {

                var oRouter = this.getOwnerComponent().getRouter();

                var oRoute = oRouter.getRoute(
                    "RouteEmployeeObjectPage"
                );

                oRoute.attachPatternMatched(
                    this._onObjectMatched,
                    this
                );
            },

            // =====================================================
            // IDENTIFICAR COLABORADOR SELECIONADO
            // =====================================================

            _onObjectMatched: function (oEvent) {

                var sEmployee = oEvent.getParameter(
                    "arguments"
                ).Employee;

                this._sEmployee = sEmployee;

                if (!sEmployee) {

                    MessageBox.error(
                        "Não foi informada a matrícula do colaborador."
                    );

                    this.onNavBack();

                    return;
                }

                var oModel = this.getView().getModel();

                if (!oModel) {

                    MessageBox.error(
                        "O serviço OData do Cockpit HCM não está disponível."
                    );

                    return;
                }

                var sEntityPath;

                try {

                    sEntityPath = "/" + oModel.createKey(
                        "EmployeeOverview",
                        {
                            Employee: sEmployee
                        }
                    );

                } catch (oError) {

                    MessageBox.error(
                        "Não foi possível identificar o colaborador selecionado."
                    );

                    return;
                }

                this.getView().setBusy(false);

                this.getView().bindElement({
                    path: sEntityPath
                });

                this._updateFullScreenButton();
            },

            // =====================================================
            // GERAR DOSSIÊ INDIVIDUAL
            // =====================================================

            onGenerateIndividualDossier: function () {

                var oView = this.getView();
                var oModel = oView.getModel();
                var sEmployee = this._sEmployee;

                if (!sEmployee) {

                    MessageBox.error(
                        "Não foi possível identificar a matrícula do colaborador."
                    );

                    return;
                }

                if (!oModel) {

                    MessageBox.error(
                        "O serviço OData do Cockpit HCM não está disponível."
                    );

                    return;
                }

                var sEntityPath;

                try {

                    sEntityPath = "/" + oModel.createKey(
                        "EmployeeOverview",
                        {
                            Employee: sEmployee
                        }
                    );

                } catch (oError) {

                    MessageBox.error(
                        "Não foi possível montar a consulta do colaborador."
                    );

                    return;
                }

                oView.setBusy(true);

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

                        oView.setBusy(false);

                        if (!oData) {

                            MessageBox.error(
                                "Não foram encontrados dados para gerar o dossiê."
                            );

                            return;
                        }

                        try {

                            // O formatador recebe um único colaborador.
                            DossierFormatter.print(oData);

                        } catch (oError) {

                            MessageBox.error(
                                "Não foi possível preparar o dossiê individual: " +
                                (oError.message || "Erro inesperado.")
                            );

                        }

                    },

                    error: function (oError) {

                        oView.setBusy(false);

                        MessageBox.error(
                            "Erro ao carregar os dados do colaborador para o dossiê."
                        );

                    }

                });
            },

            // =====================================================
            // EXPANDIR / RESTAURAR PAINEL
            // =====================================================

            onToggleFullScreen: function () {

                var oFCL = this.getOwnerComponent()
                    .getRootControl()
                    .byId("fcl");

                if (!oFCL) {
                    return;
                }

                var bFullScreen =
                    oFCL.getLayout() === "MidColumnFullScreen";

                oFCL.setLayout(
                    bFullScreen
                        ? "TwoColumnsMidExpanded"
                        : "MidColumnFullScreen"
                );

                this._updateFullScreenButton();
            },

            // =====================================================
            // ATUALIZAR BOTÃO DE TELA EXPANDIDA
            // =====================================================

            _updateFullScreenButton: function () {

                var oFCL = this.getOwnerComponent()
                    .getRootControl()
                    .byId("fcl");

                var oButton = this.byId("toggleFullScreen");

                if (!oFCL || !oButton) {
                    return;
                }

                var bFullScreen =
                    oFCL.getLayout() === "MidColumnFullScreen";

                oButton.setIcon(
                    bFullScreen
                        ? "sap-icon://exit-full-screen"
                        : "sap-icon://full-screen"
                );

                oButton.setText(
                    bFullScreen
                        ? "Restaurar"
                        : "Expandir"
                );

                oButton.setTooltip(
                    bFullScreen
                        ? "Restaurar visualização dividida"
                        : "Expandir dossiê"
                );
            },

            // =====================================================
            // VOLTAR AO COCKPIT
            // =====================================================

            onNavBack: function () {

                var oFCL = this.getOwnerComponent()
                    .getRootControl()
                    .byId("fcl");

                if (oFCL) {
                    oFCL.setLayout("OneColumn");
                }

                this.getOwnerComponent().getRouter().navTo(
                    "RouteMain",
                    {},
                    true
                );
            }

        }
    );
});
