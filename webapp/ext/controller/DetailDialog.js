sap.ui.define([
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/MessageToast"
], function (
    Dialog,
    Button,
    MessageToast
) {
    "use strict";

    return {

        open: function (oController, oConfig) {

            var oReferenceDate = oController
                .byId("referenceDate")
                .getDateValue();

            if (!oReferenceDate) {
                MessageToast.show(
                    "Informe uma data de referência válida."
                );
                return;
            }

            if (oController[oConfig.dialogProperty]) {
                return;
            }

            var oODataModel = oController
                .getOwnerComponent()
                .getModel();

            var oDetailContent = oConfig.detailModule.create(
                oODataModel,
                oReferenceDate
            );

            var oDialog;

            oDialog = new Dialog({
                title: oConfig.title,
                contentWidth: "85rem",
                contentHeight: "38rem",
                verticalScrolling: true,
                horizontalScrolling: false,
                stretchOnPhone: true,
                draggable: true,
                resizable: true,
                content: [oDetailContent],

                endButton: new Button({
                    text: "Fechar",
                    type: "Emphasized",
                    press: function () {
                        oDialog.close();
                    }
                }),

                afterClose: function () {
                    oDialog.destroy();
                    oController[oConfig.dialogProperty] = null;
                }
            });

            oController[oConfig.dialogProperty] = oDialog;

            oController.getView().addDependent(oDialog);

            oDialog.open();
        }
    };
});
