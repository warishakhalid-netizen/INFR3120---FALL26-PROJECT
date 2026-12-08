
let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');

// Connecting router with the model
let Report = require('../models/Report');

// Basic URL risk assessment based on warning signs
function assessRisk(url) {
    let score = 0;

    try {
        const parsed = new URL(url);

        // Checks for an unencrypted connection
        if (parsed.protocol === 'http:') {
            score += 30;
        }

        // Checks for potentially suspicious keywords
        if (/login|verify|password|urgent|account/i.test(url)) {
            score += 30;
        }

        // Checks for unusually long URLs
        if (url.length > 75) {
            score += 20;
        }

        if (score >= 60) {
            return `High Risk (${score}/100)`;
        }

        if (score >= 30) {
            return `Medium Risk (${score}/100)`;
        }

        return `Low Risk (${score}/100)`;

    } catch (error) {
        return 'Invalid URL';
    }
}

//Check if the user is logged in before allowing changes
function requireLogin(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    return res.status(401).json({
        error: 'Please log in first.'
    });
}

/* Read operation to display URLs submitted prior */
router.get('/', async(req, res, next) => {

    try {

        const ReportList = await Report.find();

        res.render('report', {
            title: 'LinkHop Reports',
            ReportList: ReportList
        });

    }

    catch(err) {
        console.log(err);

        res.render('report', {
            error: 'Error on Server',
            ReportList: []
        });
    }

});

/* Create operation for link submission*/
router.get('/add', async(req, res, next) => {

    try {

        res.render('Reports/add', {
            title: 'Submit URL'
        });

    }

    catch(err) {
        console.log(err);

        res.render('Reports/add', {
            title: 'Submit URL',
            error: 'Error on Server'
        });
    }

});


/* Post operation for saving a submitted URL */
router.post('/add', async(req, res, next) => {

    try {

        let newReport = Report({

            "url": req.body.url,
            "lurecategory": req.body.lurecategory,
            "description": req.body.description,
            riskstatus: assessRisk(req.body.url),
            "submissiondate": new Date()

        });

        await Report.create(newReport);

        // Redirects the user to the reports page after saving
        res.redirect('/reports');

    }

    catch(err) {
        console.log(err);

        res.render('Reports/add', {
            title: 'Submit URL',
            error: 'Error saving report'
        });
    }

});

// Retrieves saved reports and displays them using EJS
router.get('/view', async (req, res, next) => {
    try {
        const ReportList = await Report.find();

        res.render('report', {
            title: 'LinkHop Reports',
            ReportList: ReportList
        });
    } catch (err) {
        console.log(err);

        res.render('report', {
            title: 'LinkHop Reports',
            error: 'Error on Server',
            ReportList: []
        });
    }
});

// READ: Sends all saved reports to Angular in JSON format
router.get('/api', async (req, res) => {
    try {
        const reports = await Report.find();
        res.json(reports);
    } catch (err) {
        res.status(500).json({ error: 'Error retrieving reports' });
    }
});

// CREATE: Saves a new report submitted from Angular
router.post('/api', async (req, res) => {
    try {
        const newReport = await Report.create({
            url: req.body.url,
            lurecategory: req.body.lurecategory,
            description: req.body.description,
            "riskstatus": assessRisk(req.body.url),
            submissiondate: new Date()
        });

        // Confirms that the report was successfully created
        res.status(201).json(newReport);
    } catch (err) {
        res.status(400).json({ error: 'Error saving report' });
    }
});

// UPDATE: Only logged-in users can edit reports
router.put('/api/:id', requireLogin, async (req, res) => {
    try {
        // Checks that the required fields are not empty
        if (!req.body.url?.trim() || !req.body.lurecategory?.trim()) {
            return res.status(400).json({ error: 'Required fields are missing' });
        }

        // Finds the report by its ID and updates its information
        const report = await Report.findByIdAndUpdate(
            req.params.id,
            {
                    url: req.body.url,
                    lurecategory: req.body.lurecategory,
                    description: req.body.description,
                    riskstatus: assessRisk(req.body.url)
            },
            { new: true, runValidators: true }
        );

        // Returns an error if the report does not exist
        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }
        // Sends the updated report back to Angular
        res.json(report);
    } catch (err) {
        res.status(400).json({ error: 'Error updating report' });
    }
});

//Delete Operation: Only logged-in users can delete reports

router.delete('/api/:id', requireLogin, async (req, res) => {
    try {
        // Finds and deletes the report using its ID
        const report = await Report.findByIdAndDelete(req.params.id);

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }
        // Confirms that the report was deleted
        res.json({ message: 'Report deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error deleting report' });
    }
});

// Exports the router so it can be used in app.js
module.exports = router;