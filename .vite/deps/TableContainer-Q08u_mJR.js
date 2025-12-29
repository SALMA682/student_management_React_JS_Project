import { i as __toESM, t as require_react } from "./react-BhPhf8gb.js";
import { At as require_prop_types, Ot as composeClasses, i as styled_default, kt as clsx_default, nt as generateUtilityClass, t as useDefaultProps, tt as generateUtilityClasses, ut as require_jsx_runtime } from "./DefaultPropsProvider-COwug9_9.js";

//#region node_modules/@mui/material/esm/TableContainer/tableContainerClasses.js
function getTableContainerUtilityClass(slot) {
	return generateUtilityClass("MuiTableContainer", slot);
}
var tableContainerClasses = generateUtilityClasses("MuiTableContainer", ["root"]);
var tableContainerClasses_default = tableContainerClasses;

//#endregion
//#region node_modules/@mui/material/esm/TableContainer/TableContainer.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_prop_types = /* @__PURE__ */ __toESM(require_prop_types(), 1);
var import_jsx_runtime = require_jsx_runtime();
var useUtilityClasses = (ownerState) => {
	const { classes } = ownerState;
	return composeClasses({ root: ["root"] }, getTableContainerUtilityClass, classes);
};
var TableContainerRoot = styled_default("div", {
	name: "MuiTableContainer",
	slot: "Root"
})({
	width: "100%",
	overflowX: "auto"
});
var TableContainer = /* @__PURE__ */ import_react.forwardRef(function TableContainer$1(inProps, ref) {
	const props = useDefaultProps({
		props: inProps,
		name: "MuiTableContainer"
	});
	const { className, component = "div", ...other } = props;
	const ownerState = {
		...props,
		component
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableContainerRoot, {
		ref,
		as: component,
		className: clsx_default(useUtilityClasses(ownerState).root, className),
		ownerState,
		...other
	});
});
TableContainer.propTypes = {
	children: import_prop_types.default.node,
	classes: import_prop_types.default.object,
	className: import_prop_types.default.string,
	component: import_prop_types.default.elementType,
	sx: import_prop_types.default.oneOfType([
		import_prop_types.default.arrayOf(import_prop_types.default.oneOfType([
			import_prop_types.default.func,
			import_prop_types.default.object,
			import_prop_types.default.bool
		])),
		import_prop_types.default.func,
		import_prop_types.default.object
	])
};
var TableContainer_default = TableContainer;

//#endregion
export { getTableContainerUtilityClass as n, tableContainerClasses_default as r, TableContainer_default as t };
//# sourceMappingURL=TableContainer-Q08u_mJR.js.map