/* Test-only dependencies; the website itself needs none. */
function resolve(name) {
 try { return require.resolve(name); }
 catch { return require.resolve(name, {paths:[process.env.HUNA_TEST_DEPS,'/tmp/huna-test-tools/node_modules','/private/tmp/huna-cms-test-tools/node_modules'].filter(Boolean)}); }
}
module.exports = { playwright:require(resolve('playwright')), resolve };
