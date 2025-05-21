const dateRegexObject = {
    //LATER TRY TO USE THE UPDATED NAME OF DATE REGEX AS THE KEY NAME
    dateRegex1: {
        iterateName: "dateRegex1",
        dateRegex1: "dateRegex1",
        name: "MM-DD-YYYY or MM/DD/YYYY",
        regex: /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/
    },
    dateRegex2: {
        iterateName: "dateRegex2",
        dateRegex2: "dateRegex2",
        name: "YYYY-MM-DD or YYYY/MM/DD",
        regex: /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/
    },
    dateRegex3: {
        iterateName: "dateRegex3",
        dateRegex3: "dateRegex3",
        name: "YYYY-MM-DDThhmm or YYYY-MM-DDThhmmss",
        regex: /^(\d{4})-(\d{2})-(\d{2})T\d{6}$/
    },
    dateRegex4: {
        iterateName: "dateRegex4",
        dateRegex4: "dateRegex4",
        name: "YYYY-MM-DDThh:mm:ss",
        regex: /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}$/
    },
    dateRegex5: {
        iterateName: "dateRegex5",
        dateRegex5: "dateRegex5",
        name: "YYYY-MM-DD-HH-MM or YYYY-MM-DD-HH-MM-SS",
        regex: /^(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})-(\d{2})(?:-(\d{2}))?)?/
    },
    dateRegex6: {
        iterateName: "dateRegex6",
        dateRegex6: "dateRegex6",
        name: "Last resort: try to find any YYYY-MM-DD pattern in the string",
        regex: /(\d{4})-(\d{2})-(\d{2})/
    },
};



// Process each row of the CSV
function processOrgDefinedId(orgDefinedId) {
console.log("🚀 ~ processOrgDefinedId ~ orgDefinedId:", orgDefinedId)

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

function dateExtractor(dateString, dateRegexFormat) {
    if(!dateString || !dateRegexFormat) {
        return null;
    }
    let object = Object.values(dateRegexObject).find(({ iterateName }) => iterateName === dateRegexFormat);
    let match = dateString.match(object.regex);
    const date = null;

    if (match) {
        if (dateRegexFormat === "dateRegex1") {
            // MINUS -1 FOR MONTHS IN MATCH FIRST POSITION
            // MM-DD-YYYY format
            const month = parseInt(match[1], 10) - 1;
            const day = parseInt(match[2], 10);
            const year = parseInt(match[3], 10);
            date = new Date(year, month, day);
        }
        else {
            // MINUS -1 FOR MONTHS IN MATCH SECOND POSITION
            const year = parseInt(match[1], 10);
            const month = parseInt(match[2], 10) - 1;
            const day = parseInt(match[3], 10);
            date = new Date(year, month, day);
        }
    }

    return date;
}



module.exports = {
    dateRegexObject,
    processOrgDefinedId,
    dateExtractor,
};