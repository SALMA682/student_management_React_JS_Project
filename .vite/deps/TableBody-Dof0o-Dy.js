import { i as __toESM, t as require_react } from "./react-BhPhf8gb.js";
import { At as require_prop_types, Ot as composeClasses, i as styled_default, kt as clsx_default, nt as generateUtilityClass, t as useDefaultProps, tt as generateUtilityClasses, ut as require_jsx_runtime } from "./DefaultPropsProvider-COwug9_9.js";
import { t as Tablelvl2Context_default } from "./Tablelvl2Context-DcwQu6DJ.js";

//#region node_modules/@mui/material/esm/TableBody/tableBodyClasses.js
function getTableBodyUtilityClass(slot) {
	return generateUtilityClass("MuiTableBody", slot);
}
var tableBodyClasses = generateUtilityClasses("MuiTableBody", ["root"]);
var tableBodyClasses_default = tableBodyClasses;

//#endregion
//#region node_modules/@mui/material/esm/TableBody/TableBody.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_prop_types = /* @__PURE__ */ __toESM(require_prop_types(), 1);
var import_jsx_runtime = require_jsx_runtime();
var useUtilityClasses = (ownerState) => {
	const { classes } = ownerState;
	return composeClasses({ root: ["root"] }, getTableBodyUtilityClass, classes);
};
var TableBodyRoot = styled_default("tbody", {
	name: "MuiTableBody",
	slot: "Root"
})({ display: "table-row-group" });
var tablelvl2 = { variant: "body" };
var defaultComponent = "tbody";
var TableBody = /* @__PURE__ */ import_react.forwardRef(function TableBody$1(inProps, ref) {
	const props = useDefaultProps({
		props: inProps,
		name: "MuiTableBody"
	});
	const { className, component = defaultComponent, ...other } = props;
	const ownerState = {
		...props,
		component
	};
	const classes = useUtilityClasses(ownerState);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tablelvl2Context_default.Provider, {
		value: tablelvl2,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBodyRoot, {
			className: clsx_default(classes.root, className),
			as: component,
			ref,
			role: component === defaultComponent ? null : "rowgroup",
			ownerState,
			...other
		})
	});
});
TableBody.propTypes = {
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
var TableBody_default = TableBody;

//#endregion
export { getTableBodyUtilityClass as n, tableBodyClasses_default as r, TableBody_default as t };
//# sourceMappingURL=TableBody-Dof0o-Dy.js.map