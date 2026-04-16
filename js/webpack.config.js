const configModule = require(process.env.WEBPACK_CONFIG_COMMON);
const commonConfig = configModule.makeConfig();

module.exports = Object.assign({}, commonConfig, {

    output: Object.assign({}, commonConfig.output, {
        filename: "kalyani-iot-traceability_portal.js"
    })

});