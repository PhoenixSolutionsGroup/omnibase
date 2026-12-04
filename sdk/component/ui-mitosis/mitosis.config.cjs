/** @type {import('@builder.io/mitosis').MitosisConfig} */
module.exports = {
	files: "src/**",
	targets: ["react", "vue"],
	dest: "output",
	commonOptions: {
		typescript: true,
	},
	options: {
		react: {
			stylesType: "style-tag",
			stateType: "useState",
			type: "dom",
			addUseClientDirectiveIfNeeded: true,
		},
		vue: {
			api: "composition",
		},
	},
};
