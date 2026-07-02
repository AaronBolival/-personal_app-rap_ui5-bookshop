/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["bookshop2/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
