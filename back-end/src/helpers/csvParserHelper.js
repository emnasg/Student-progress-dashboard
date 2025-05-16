const dateRegexObj = [
    //LATER TRY TO USE THE NAME OF DATE REGEX AS THE KEY NAME
    {
        dateRegex: dateRegex1,
        name: "MM-DD-YYYY or MM/DD/YYYY",
        regex: /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/
    },
    {
        dateRegex: dateRegex2,
        name: "YYYY-MM-DD or YYYY/MM/DD",
        regex: /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/
    },
    {
        dateRegex: dateRegex3,
        name: "YYYY-MM-DDThhmm or YYYY-MM-DDThhmmss",
        regex: /^(\d{4})-(\d{2})-(\d{2})T\d{6}$/
    },
    {
        dateRegex: dateRegex4,
        name: "YYYY-MM-DDThh:mm:ss",
        regex: /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}$/
    },
    {
        dateRegex: dateRegex5,
        name: "YYYY-MM-DD-HH-MM or YYYY-MM-DD-HH-MM-SS",
        regex: /^(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})-(\d{2})(?:-(\d{2}))?)?/
    },
];



// Process each row of the CSV
function processOrgDefinedId(orgDefinedId) {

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


function parseFileDate(dateString) {

    return dateString;
}

function dateExtractor_YYYY_MM_DD(dateString,dateRegexFormat) {
    let regex = dateRegexArray.find(({ dateRegex }) => dateRegex === dateRegexFormat).regex;
    let match = dateString.match(dateRegex1);

    if (match) {
        // YYYY-MM-DD format
        const year = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1;
        const day = parseInt(match[3], 10);
        const date = new Date(year, month, day);
        return date;
    }
    return null;
}



module.exports = {
    processOrgDefinedId,
};