sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/KPIManager",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/DetailDialog",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeFilter",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/ValueHelp",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeTable",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeTableHelper",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/detail/ActiveEmployeeDetail",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/detail/HiringDetail",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/detail/AbsenceDetail",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/detail/AbsenceQuotaExpiryDetail",
    "com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/ext/controller/EmployeeDossierBatch"

], function (
    Controller,
    KPIManager,
    DetailDialog,
    EmployeeFilter,
    ValueHelp,
    EmployeeTable,
    EmployeeTableHelper,
    ActiveEmployeeDetail,
    HiringDetail,
    AbsenceDetail,
    AbsenceQuotaExpiryDetail,
    EmployeeDossierBatch
) {
    "use strict";

    return Controller.extend(
        "com.moovilms.hcmcockpit.freestyle.zui5hcmcockpitfreestyle.controller.Main",
        {

            // =====================================================
            // INICIALIZAÇÃO
            // =====================================================

            onInit: function () {

                this._aEmployeeFilters = [];

                this._oActiveEmployeeDialog = null;
                this._oHiringDialog = null;
                this._oAbsenceDialog = null;
                this._oAbsenceQuotaExpiryDialog = null;

                // Estado da ordenação da tabela
                this._sEmployeeSortProperty = null;
                this._bEmployeeSortDescending = false;

                this._attachDesktopEmployeeTableBinding();

                KPIManager.initialize(this);
            },

            // =====================================================
            // CONTAGEM DE COLABORADORES
            // =====================================================

            onEmployeeTableUpdateFinished: function () {

                var oTable = EmployeeTableHelper.getTable(this);

                var oBinding = EmployeeTableHelper.getBinding(oTable);

                if (!oBinding) {
                    return;
                }

                var iCount = oBinding.getLength();

                if (iCount < 0) {
                    iCount = oBinding.getCurrentContexts().length;
                }

                // Ajusta a quantidade de linhas visíveis no desktop
                // para evitar a barra de rolagem vertical interna.
                if (oTable.isA("sap.ui.table.Table")) {

                    var iVisibleRows = Math.max(iCount, 1);

                    if (
                        this._iLastEmployeeVisibleRows !== iVisibleRows
                    ) {

                        this._iLastEmployeeVisibleRows = iVisibleRows;

                        oTable.setVisibleRowCount(iVisibleRows);
                    }
                }

                var sText = iCount === 1
                    ? "1 colaborador"
                    : iCount + " colaboradores";

                var oCountDesktop = this.byId("employeeCountDesktop");
                var oCountMobile = this.byId("employeeCountMobile");

                if (oCountDesktop) {
                    oCountDesktop.setText(sText);
                }

                if (oCountMobile) {
                    oCountMobile.setText(sText);
                }
            },

            // =====================================================
            // ORDENAÇÃO DA TABELA DE COLABORADORES
            // =====================================================

            onSortEmployeeTable: function (oEvent) {

                EmployeeTable.onSort(this, oEvent);
            },

            // =====================================================
            // DETALHAMENTO DOS KPIs
            // =====================================================

            onOpenActiveEmployeeDetail: function () {

                DetailDialog.open(this, {
                    title: "Detalhamento - Colaboradores ativos",
                    dialogProperty: "_oActiveEmployeeDialog",
                    detailModule: ActiveEmployeeDetail
                });
            },

            onOpenHiringDetail: function () {

                DetailDialog.open(this, {
                    title: "Detalhamento - Admissões e reentradas",
                    dialogProperty: "_oHiringDialog",
                    detailModule: HiringDetail
                });
            },

            onOpenAbsenceDetail: function () {

                DetailDialog.open(this, {
                    title: "Detalhamento - Ausências e férias",
                    dialogProperty: "_oAbsenceDialog",
                    detailModule: AbsenceDetail
                });
            },

            onOpenAbsenceQuotaExpiryDetail: function () {

                DetailDialog.open(this, {
                    title: "Detalhamento - Cotas a vencer",
                    dialogProperty: "_oAbsenceQuotaExpiryDialog",
                    detailModule: AbsenceQuotaExpiryDetail
                });
            },

            // =====================================================
            // VALUE HELP - COLABORADORES
            // =====================================================

            onOpenEmployeeVH: function () {

                ValueHelp.onOpenEmployee(this);
            },

            // =====================================================
            // VALUE HELP - EMPRESA
            // =====================================================

            onOpenCompanyVH: function () {

                ValueHelp.onOpenCompany(this);
            },

            // =====================================================
            // VALUE HELP - ÁREA DE PESSOAL
            // =====================================================

            onOpenPersonnelAreaVH: function () {

                ValueHelp.onOpenPersonnelArea(this);
            },

            // =====================================================
            // VALUE HELP - SUBÁREA DE PESSOAL
            // =====================================================

            onOpenPersonnelSubareaVH: function () {

                ValueHelp.onOpenPersonnelSubarea(this);
            },

            // =====================================================
            // VALUE HELP - GRUPO DE EMPREGADOS
            // =====================================================

            onOpenEmployeeGroupVH: function () {

                ValueHelp.onOpenEmployeeGroup(this);
            },

            // =====================================================
            // VALUE HELP - SUBGRUPO DE EMPREGADOS
            // =====================================================

            onOpenEmployeeSubgroupVH: function () {

                ValueHelp.onOpenEmployeeSubgroup(this);
            },

            // =====================================================
            // VALUE HELP - UNIDADE ORGANIZACIONAL
            // =====================================================

            onOpenOrgUnitVH: function () {

                ValueHelp.onOpenOrgUnit(this);
            },

            // =====================================================
            // VALUE HELP - CARGO
            // =====================================================

            onOpenPositionVH: function () {

                ValueHelp.onOpenPosition(this);
            },

            // =====================================================
            // VALUE HELP - CENTRO DE CUSTO
            // =====================================================

            onOpenCostCenterVH: function () {

                ValueHelp.onOpenCostCenter(this);
            },

            // =====================================================
            // ALTERAÇÃO DOS FILTROS DEPENDENTES
            // =====================================================

            onPersonnelAreaChange: function () {

                EmployeeFilter.onPersonnelAreaChange(this);
            },

            onEmployeeGroupChange: function () {

                EmployeeFilter.onEmployeeGroupChange(this);
            },

            // =====================================================
            // APLICAR FILTROS
            // =====================================================

            onApplyEmployeeFilters: function () {

                EmployeeFilter.onApply(this);
            },

            // =====================================================
            // LIMPAR FILTROS
            // =====================================================

            onClearEmployeeFilters: function () {

                EmployeeFilter.onClear(this);
            },

            // =====================================================
            // DATA GLOBAL DE REFERÊNCIA
            // =====================================================

            onReferenceDateChange: function (oEvent) {

                KPIManager.onReferenceDateChange(this, oEvent);
            },
            // =====================================================
            // NAVEGAÇÃO PARA O DOSSIÊ DO COLABORADOR
            // =====================================================

            onEmployeeDesktopRowPress: function (oEvent) {

                var oTable = oEvent.getSource();

                var oContext = oEvent.getParameter("rowContext");

                if (!oContext) {

                    var iRowIndex = oEvent.getParameter("rowIndex");

                    if (iRowIndex >= 0) {
                        oContext = oTable.getContextByIndex(iRowIndex);
                    }
                }

                if (!oContext) {
                    return;
                }

                this._navigateToEmployeeObjectPage(oContext);
            },

            onEmployeeMobileRowPress: function (oEvent) {

                var oItem = oEvent.getSource();

                var oContext = oItem.getBindingContext();

                if (!oContext) {
                    return;
                }

                this._navigateToEmployeeObjectPage(oContext);
            },

            _navigateToEmployeeObjectPage: function (oContext) {

                var sEmployee = oContext.getProperty("Employee");

                if (!sEmployee) {
                    return;
                }

                this.getOwnerComponent().getRouter().navTo(
                    "RouteEmployeeObjectPage",
                    {
                        Employee: sEmployee
                    }
                );
            },
            _attachDesktopEmployeeTableBinding: function () {
                var oTable = this.byId("employeeTableDesktop");

                if (!oTable) {
                    return;
                }

                var oBinding = oTable.getBinding("rows");

                if (!oBinding) {
                    oTable.attachEventOnce("rowsUpdated", function () {
                        this._attachDesktopEmployeeTableBinding();
                    }, this);

                    return;
                }

                if (this._oDesktopEmployeeBinding === oBinding) {
                    return;
                }

                if (this._oDesktopEmployeeBinding) {
                    this._oDesktopEmployeeBinding.detachChange(
                        this._onDesktopEmployeeBindingChange,
                        this
                    );
                }

                this._oDesktopEmployeeBinding = oBinding;

                oBinding.attachChange(
                    this._onDesktopEmployeeBindingChange,
                    this
                );

                this._updateDesktopEmployeeTableHeight();
            },

            _onDesktopEmployeeBindingChange: function () {
                this._updateDesktopEmployeeTableHeight();
            },

            _updateDesktopEmployeeTableHeight: function () {
                var oTable = this.byId("employeeTableDesktop");

                if (!oTable) {
                    return;
                }

                var oBinding = oTable.getBinding("rows");

                if (!oBinding) {
                    return;
                }

                var iCount = oBinding.getLength();

                if (iCount < 0 || !oBinding.isLengthFinal()) {
                    return;
                }

                var iVisibleRows = Math.max(iCount, 1);

                if (oTable.getVisibleRowCount() !== iVisibleRows) {
                    oTable.setVisibleRowCount(iVisibleRows);
                }
            },
            onEmployeeDesktopCellClick: function (oEvent) {
                var iRowIndex = oEvent.getParameter("rowIndex");

                if (iRowIndex < 0) {
                    return;
                }

                var oTable = this.byId("employeeTableDesktop");
                var oContext = oTable.getContextByIndex(iRowIndex);

                if (!oContext) {
                    return;
                }

                this._navigateToEmployeeObjectPage(oContext);
            },
            onSelectAllEmployees: function () {
                var oTable = this.byId("employeeTableDesktop");

                if (!oTable) {
                    return;
                }

                var oBinding = oTable.getBinding("rows");

                if (!oBinding) {
                    return;
                }

                var iTotalRows = oBinding.getLength();

                if (iTotalRows < 0 || !oBinding.isLengthFinal()) {
                    return;
                }

                if (iTotalRows === 0) {
                    oTable.clearSelection();
                    this._updateEmployeeSelectionCount();
                    return;
                }

                oTable.clearSelection();
                oTable.addSelectionInterval(0, iTotalRows - 1);

                this._updateEmployeeSelectionCount();
            },

            onClearEmployeeSelection: function () {
                var oTable = this.byId("employeeTableDesktop");

                if (!oTable) {
                    return;
                }

                oTable.clearSelection();

                this._updateEmployeeSelectionCount();
            },

            onEmployeeDesktopSelectionChange: function () {
                this._updateEmployeeSelectionCount();
            },

           _updateEmployeeSelectionCount: function () {
                var oTable = this.byId("employeeTableDesktop");

                if (!oTable) {
                    return;
                }

                var iSelectedCount = oTable.getSelectedIndices().length;

                var oSelectedCount = this.byId("employeeSelectedCount");

                if (oSelectedCount) {
                    oSelectedCount.setText(
                        iSelectedCount + (iSelectedCount === 1
                            ? " selecionado"
                            : " selecionados")
                    );
                }

                var oGenerateButton = this.byId("btnGenerateDossiers");

                if (oGenerateButton) {
                    oGenerateButton.setEnabled(iSelectedCount > 0);
                }
            },
            // =====================================================
            // GERAR DOSSIÊS DOS COLABORADORES SELECIONADOS
            // =====================================================

            onGenerateSelectedDossiers: function () {

                EmployeeDossierBatch.execute(this);

            }
        }
    );
});
