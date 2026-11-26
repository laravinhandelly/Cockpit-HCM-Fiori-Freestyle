/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
