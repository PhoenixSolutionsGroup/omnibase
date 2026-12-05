/** @type {import('@builder.io/mitosis').MitosisConfig} */
module.exports = {
	files: "src/**",
	targets: ["react", "vue", "svelte"],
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
