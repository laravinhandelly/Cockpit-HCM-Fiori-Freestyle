
sap.ui.define([], function () {
    "use strict";

    // =====================================================
    // FUNÇÕES AUXILIARES
    // =====================================================

    function escapeHtml(value) {
        if (value === null || value === undefined || value === "") {
            return "—";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatDate(value) {
        if (!value) {
            return "—";
        }

        var date;
        var match = typeof value === "string"
            ? value.match(/^\/Date\((-?\d+)\)\/$/)
            : null;

        if (match) {
            date = new Date(parseInt(match[1], 10));
        } else if (value instanceof Date) {
            date = value;
        } else {
            date = new Date(value);
        }

        if (isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleDateString("pt-BR", {
            timeZone: "UTC"
        });
    }

    function value(object, field, formatter) {
        var result = object && object[field];

        if (formatter) {
            result = formatter(result);
        }

        return escapeHtml(result);
    }

    function section(title, content) {
        return [
            '<section class="section">',
            '<h2>', escapeHtml(title), '</h2>',
            content || '<p class="empty">Nenhuma informação disponível.</p>',
            '</section>'
        ].join("");
    }

    function fields(items) {
        return [
            '<div class="field-grid">',

            items.map(function (item) {
                return [
                    '<div class="field">',
                    '<span class="field-label">',
                    escapeHtml(item.label),
                    '</span>',
                    '<span class="field-value">',
                    item.value,
                    '</span>',
                    '</div>'
                ].join("");
            }).join(""),

            '</div>'
        ].join("");
    }

    function table(headers, rows) {
        if (!rows || !rows.length) {
            return '<p class="empty">Nenhum registro encontrado.</p>';
        }

        return [
            '<div class="table-wrapper">',
            '<table>',

            '<thead><tr>',

            headers.map(function (header) {
                return '<th>' + escapeHtml(header) + '</th>';
            }).join(""),

            '</tr></thead>',

            '<tbody>',

            rows.map(function (row) {
                return '<tr>' + row.map(function (cell) {
                    return '<td>' + escapeHtml(cell) + '</td>';
                }).join("") + '</tr>';
            }).join(""),

            '</tbody>',
            '</table>',
            '</div>'
        ].join("");
    }

    function collection(employee, navigation) {
        var result = employee && employee[navigation];

        if (Array.isArray(result)) {
            return result;
        }

        if (result && Array.isArray(result.results)) {
            return result.results;
        }

        return [];
    }

    function firstValue(object, fields) {
        var i;
        var current;

        for (i = 0; i < fields.length; i += 1) {
            current = object && object[fields[i]];

            if (current !== null &&
                current !== undefined &&
                current !== "") {
                return current;
            }
        }

        return "—";
    }

    // =====================================================
    // DOCUMENTO INDIVIDUAL DO COLABORADOR
    // =====================================================

    function employeeDocument(employee) {

        var address = collection(employee, "to_Address");
        var history = collection(employee, "to_OrgHistory");
        var hiring = collection(employee, "to_Hiring");
        var absences = collection(employee, "to_Absences");
        var quotas = collection(employee, "to_AbsenceQuotas");

        // =================================================
        // 01 - DADOS PESSOAIS
        // =================================================

        var personal = fields([

            {
                label: "Matrícula",
                value: value(employee, "Employee")
            },
            {
                label: "Nome completo",
                value: value(employee, "EmployeeFullName")
            },
            {
                label: "Data de nascimento",
                value: value(employee, "BirthDate", formatDate)
            },
            {
                label: "Gênero",
                value: value(employee, "GenderDescription")
            },
            {
                label: "Estado civil",
                value: value(employee, "MaritalStatusDescription")
            },
            {
                label: "Desde",
                value: value(employee, "MaritalStatusSince", formatDate)
            },
            {
                label: "Nacionalidade",
                value: value(employee, "NationalityDescription")
            },
            {
                label: "Idioma",
                value: value(employee, "ComLanguageDescription")
            },
            {
                label: "Forma de tratamento",
                value: value(employee, "FormOfAddressDescription")
            },
            {
                label: "Título",
                value: value(employee, "TitleDescription")
            }

        ]);

        // =================================================
        // 02 - DADOS ORGANIZACIONAIS
        // =================================================

        var organizational = fields([

            {
                label: "Empresa",
                value: value(employee, "CompanyCode")
            },
            {
                label: "Área de pessoal",
                value: value(employee, "PersonnelArea")
            },
            {
                label: "Subárea de pessoal",
                value: value(employee, "PersonnelSubarea")
            },
            {
                label: "Grupo de empregados",
                value: value(employee, "EmployeeGroup")
            },
            {
                label: "Subgrupo de empregados",
                value: value(employee, "EmployeeSubgroup")
            },
            {
                label: "Unidade organizacional",
                value: value(employee, "OrganizationalUnitDescription")
            },
            {
                label: "Código da unidade",
                value: value(employee, "OrganizationalUnit")
            },
            {
                label: "Posição",
                value: value(employee, "PositionDescription")
            },
            {
                label: "Código da posição",
                value: value(employee, "EmployeePosition")
            },
            {
                label: "Centro de custo",
                value: value(employee, "CostCenter")
            }

        ]);

        // =================================================
        // 03 - ENDEREÇOS
        // =================================================

        var addresses = table(

            [
                "Tipo",
                "Logradouro e número",
                "Complemento",
                "Nome adicional",
                "Bairro",
                "Cidade",
                "Região/Estado",
                "CEP",
                "País",
                "Telefone"
            ],

            address.map(function (item) {

                return [

                    item.AddressTypeDescription,

                    [
                        item.Street,
                        item.HouseNumber
                    ].filter(Boolean).join(", "),

                    item.AddressComplement,
                    item.AdditionalName,
                    item.District,
                    item.City,
                    item.Region,
                    item.PostalCode,
                    item.Country,
                    item.Telephone

                ];

            })

        );

        // =================================================
        // 04 - HISTÓRICO ORGANIZACIONAL
        // =================================================

        var histories = table(

            [
                "Área",
                "Subárea",
                "Grupo",
                "Subgrupo",
                "Início",
                "Fim"
            ],

            history.map(function (item) {

                return [

                    item.PersonnelAreaDescription || item.PersonnelArea,

                    item.PersonnelSubareaDescription || item.PersonnelSubarea,

                    item.EmployeeGroupDescription || item.EmployeeGroup,

                    item.EmployeeSubgroupDescription || item.EmployeeSubgroup,

                    formatDate(item.ValidFrom),

                    formatDate(item.ValidTo)

                ];

            })

        );

        // =================================================
        // 05 - ADMISSÕES E REINGRESSOS
        // =================================================

        var hirings = table(

            [
                "Movimentação",
                "Tipo de ação",
                "Motivo",
                "Data"
            ],

            hiring.map(function (item) {

                return [

                    item.HiringTypeDescription,

                    item.ActionType,

                    item.ActionReason,

                    formatDate(item.HiringDate)

                ];

            })

        );

        // =================================================
        // 06 - AUSÊNCIAS E FÉRIAS
        // =================================================

        var absenceData = table(

            [
                "Tipo de ausência",
                "Início",
                "Fim",
                "Dias",
                "Horas"
            ],

            absences.map(function (item) {

                return [

                    item.AbsenceTypeDescription || item.AbsenceType,

                    formatDate(item.ValidFrom),

                    formatDate(item.ValidTo),

                    item.AbsenceDays,

                    item.AbsenceHours

                ];

            })

        );

        // =================================================
        // 07 - COTAS DE AUSÊNCIA
        // =================================================

        var quotaData = table(

            [
                "Tipo de cota",
                "Quantidade",
                "Descontado",
                "Unidade",
                "Início da validade",
                "Fim da validade",
                "Início do desconto",
                "Fim do desconto"
            ],

            quotas.map(function (item) {

                return [

                    item.QuotaTypeDescription || item.QuotaType,

                    firstValue(item, [
                        "QuotaAmountWithUnit",
                        "QuotaAmount"
                    ]),

                    item.DeductedAmount,

                    item.QuotaUnitDescription || item.QuotaUnitCode,

                    formatDate(item.ValidFrom),

                    formatDate(item.ValidTo),

                    formatDate(item.DeductionStartDate),

                    formatDate(item.DeductionEndDate)

                ];

            })

        );

        // =================================================
        // MONTAGEM DO DOCUMENTO
        // =================================================

        return [

            '<article class="employee-page">',

            '<header class="employee-header">',

            '<div class="brand">COCKPIT <strong>HCM</strong></div>',

            '<div class="document-label">',
            'DOSSIÊ FUNCIONAL DO COLABORADOR',
            '</div>',

            '<h1>',
            value(employee, "EmployeeFullName"),
            '</h1>',

            '<p>Matrícula: ',
            value(employee, "Employee"),
            '</p>',

            '<div class="header-details">',

            '<span>Empresa: ',
            value(employee, "CompanyCode"),
            '</span>',

            '<span>Área: ',
            value(employee, "PersonnelArea"),
            '</span>',

            '<span>Unidade: ',
            value(employee, "OrganizationalUnitDescription"),
            '</span>',

            '<span>Posição: ',
            value(employee, "PositionDescription"),
            '</span>',

            '</div>',

            '</header>',

            section("01 · Dados pessoais", personal),

            section("02 · Dados organizacionais", organizational),

            section("03 · Endereços", addresses),

            section("04 · Histórico organizacional", histories),

            section("05 · Admissões e reingressos", hirings),

            section("06 · Ausências e férias", absenceData),

            section("07 · Cotas de ausência", quotaData),

            '<footer>',

            '<span>Documento interno · Cockpit HCM</span>',

            '<span>Emitido em ',
            escapeHtml(new Date().toLocaleString("pt-BR")),
            '</span>',

            '</footer>',

            '</article>'

        ].join("");
    }

    // =====================================================
    // MONTAGEM DO HTML
    // =====================================================

    function buildHtml(employees) {

        var aEmployees = Array.isArray(employees)
            ? employees
            : [employees];

        var page = aEmployees.map(function (employee) {
            return employeeDocument(employee);
        }).join("");

        return [

            '<!DOCTYPE html>',

            '<html lang="pt-BR">',

            '<head>',

            '<meta charset="UTF-8">',

            '<meta name="viewport" content="width=device-width, initial-scale=1.0">',

            '<title>Dossiê(s) Funcional(is) | Cockpit HCM</title>',

            '<style>',

            // ---------------------------------------------
            // CONFIGURAÇÃO GERAL
            // ---------------------------------------------

            '@page { size: A4 portrait; margin: 8mm; }',

            '* { box-sizing: border-box; }',

            'html, body {',
            'margin: 0;',
            'padding: 0;',
            'font-family: "Segoe UI", Arial, sans-serif;',
            'color: #293b4b;',
            'background: #fff;',
            '}',

            'body {',
            'font-size: 10px;',
            'line-height: 1.35;',
            '}',

            '.employee-page {',
            'width: 100%;',
            'page-break-after: always;',
            'break-after: page;',
            '}',

            '.employee-page:last-child {',
            'page-break-after: auto;',
            'break-after: auto;',
            '}',

            // ---------------------------------------------
            // CABEÇALHO
            // ---------------------------------------------

            '.employee-header {',
            'background: #153b59;',
            'color: #fff;',
            'padding: 13px 16px;',
            'margin-bottom: 12px;',
            'border-radius: 5px;',
            'border-bottom: 4px solid #75a9c6;',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            'print-color-adjust: exact;',
            '-webkit-print-color-adjust: exact;',
            '}',

            '.brand {',
            'font-size: 11px;',
            'font-weight: 700;',
            'letter-spacing: 2px;',
            'color: #c7dfed;',
            '}',

            '.brand strong {',
            'color: #fff;',
            '}',

            '.document-label {',
            'margin-top: 8px;',
            'font-size: 9px;',
            'font-weight: 600;',
            'letter-spacing: 1.3px;',
            'color: #c7dfed;',
            '}',

            'h1 {',
            'font-size: 21px;',
            'font-weight: 600;',
            'margin: 6px 0;',
            'color: #fff;',
            '}',

            '.employee-header p {',
            'margin: 0;',
            'font-size: 10px;',
            'color: #dce9f1;',
            '}',

            '.header-details {',
            'display: grid;',
            'grid-template-columns: repeat(2, minmax(0, 1fr));',
            'gap: 5px 15px;',
            'margin-top: 10px;',
            'padding-top: 8px;',
            'border-top: 1px solid #52758e;',
            'color: #e1edf4;',
            'font-size: 9px;',
            '}',

            // ---------------------------------------------
            // SEÇÕES
            // ---------------------------------------------

            '.section {',
            'margin: 0 0 11px;',
            'break-inside: auto;',
            'page-break-inside: auto;',
            '}',

            '.section h2 {',
            'font-size: 12px;',
            'font-weight: 700;',
            'color: #173f5d;',
            'padding: 0 0 5px;',
            'margin: 0 0 7px;',
            'border-bottom: 1px solid #d6e2ea;',
            'break-after: avoid;',
            'page-break-after: avoid;',
            '}',

            // ---------------------------------------------
            // CAMPOS
            // ---------------------------------------------

            '.field-grid {',
            'display: grid;',
            'grid-template-columns: repeat(3, minmax(0, 1fr));',
            'gap: 7px 14px;',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            '}',

            '.field {',
            'min-width: 0;',
            'padding: 3px 0 5px;',
            'border-bottom: 1px solid #edf1f4;',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            '}',

            '.field-label {',
            'display: block;',
            'color: #687d8e;',
            'font-size: 9px;',
            'margin-bottom: 3px;',
            '}',

            '.field-value {',
            'display: block;',
            'color: #263746;',
            'font-size: 10px;',
            'font-weight: 600;',
            'overflow-wrap: anywhere;',
            '}',

            // ---------------------------------------------
            // TABELAS
            // ---------------------------------------------

            '.table-wrapper {',
            'width: 100%;',
            'overflow: visible;',
            '}',

            'table {',
            'width: 100%;',
            'border-collapse: collapse;',
            'font-size: 9px;',
            'table-layout: auto;',
            '}',

            'thead {',
            'display: table-header-group;',
            '}',

            'tr {',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            '}',

            'th {',
            'background: #eaf1f6;',
            'color: #244b68;',
            'font-size: 9px;',
            'font-weight: 700;',
            'text-align: left;',
            '}',

            'th, td {',
            'padding: 4px 5px;',
            'border: 1px solid #e1e8ed;',
            'vertical-align: middle;',
            'overflow-wrap: anywhere;',
            '}',

            'tbody tr:nth-child(even) {',
            'background: #f6f9fb;',
            '}',

            'tbody tr:nth-child(even), th {',
            'print-color-adjust: exact;',
            '-webkit-print-color-adjust: exact;',
            '}',

            // ---------------------------------------------
            // MENSAGENS E RODAPÉ
            // ---------------------------------------------

            '.empty {',
            'color: #718292;',
            'font-size: 9px;',
            'font-style: italic;',
            'margin: 4px 0;',
            '}',

            'footer {',
            'display: flex;',
            'justify-content: space-between;',
            'gap: 10px;',
            'border-top: 1px solid #dce5eb;',
            'padding-top: 6px;',
            'margin-top: 12px;',
            'color: #718292;',
            'font-size: 8px;',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            '}',

            // ---------------------------------------------
            // VISUALIZAÇÃO NA TELA
            // ---------------------------------------------

            '@media screen {',

            'body {',
            'width: 198mm;',
            'margin: 15px auto;',
            'padding: 6mm;',
            'box-shadow: 0 2px 16px rgba(25,55,78,0.12);',
            '}',

            '}',

            // ---------------------------------------------
            // IMPRESSÃO
            // ---------------------------------------------

            '@media print {',

            'html, body {',
            'width: 100%;',
            'margin: 0;',
            'padding: 0;',
            'font-size: 10px;',
            '}',

            '.employee-page {',
            'width: 100%;',
            'page-break-after: always;',
            'break-after: page;',
            '}',

            '.employee-page:last-child {',
            'page-break-after: auto;',
            'break-after: auto;',
            '}',

            '.section h2 {',
            'break-after: avoid;',
            'page-break-after: avoid;',
            '}',

            '.field, tr, .employee-header, footer {',
            'break-inside: avoid;',
            'page-break-inside: avoid;',
            '}',

            '}',

            '</style>',

            '</head>',

            '<body>',

            page,

            '</body>',

            '</html>'

        ].join("");
    }

    // =====================================================
    // IMPRESSÃO INDIVIDUAL
    // =====================================================

    function print(employee) {

        if (!employee) {
            throw new Error(
                "Informe pelo menos um colaborador para gerar o dossiê."
            );
        }

        var aEmployees = Array.isArray(employee)
            ? employee
            : [employee];

        if (!aEmployees.length) {
            throw new Error(
                "Nenhum colaborador foi informado para gerar o dossiê."
            );
        }

        var bInvalidEmployee = aEmployees.some(function (item) {
            return !item || Array.isArray(item);
        });

        if (bInvalidEmployee) {
            throw new Error(
                "Os dados dos colaboradores são inválidos."
            );
        }

        var html = buildHtml(aEmployees);

        var oldFrame = document.getElementById(
            "hcmIndividualDossierPrintFrame"
        );

        if (oldFrame) {
            oldFrame.remove();
        }

        var iframe = document.createElement("iframe");

        iframe.id = "hcmIndividualDossierPrintFrame";
        iframe.title = "Impressão dos dossiês HCM";

        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "1px";
        iframe.style.height = "1px";
        iframe.style.border = "0";
        iframe.style.visibility = "hidden";

        document.body.appendChild(iframe);

        var printDocument = iframe.contentWindow.document;

        iframe.onload = function () {

            var printWindow = iframe.contentWindow;

            printWindow.onafterprint = function () {
                iframe.remove();
            };

            printWindow.focus();
            printWindow.print();
        };

        printDocument.open();
        printDocument.write(html);
        printDocument.close();
    }

    return {
        print: print
    };

});
