// Process each row of the CSV
function processParsedData(orgDefinedId) {

    if (orgDefinedId) {
        orgDefinedId = orgDefinedId.toString().trim();

        // First replace any # characters with W if they exist
        if (orgDefinedId.includes('#')) {
            orgDefinedId = orgDefinedId.replace(/#/g, "W");
        }

        // Always add 'W' prefix if it doesn't already start with 'W'
        if (!orgDefinedId.startsWith('W')) {
            orgDefinedId = 'W' + orgDefinedId;
        }
    }

    return orgDefinedId;
}

module.exports = {
    processParsedData,
};