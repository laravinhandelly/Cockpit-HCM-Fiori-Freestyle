/*global QUnit*/

sap.ui.define([
	"com/moovilms/hcmcockpit/freestyle/zui5hcmcockpitfreestyle/controller/Main.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Main Controller");

	QUnit.test("I should test the Main controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
