
let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');

// Connecting router with the model
let Report = require('../models/Report');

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
            "riskstatus": "Pending",
            "submissiondate": new Date()

        });

        await Report.create(newReport);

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

router.get('/api', async (req, res) => {
    try {
        const reports = await Report.find();
        res.json(reports);
    } catch (err) {
        res.status(500).json({ error: 'Error retrieving reports' });
    }
});

router.post('/api', async (req, res) => {
    try {
        const newReport = await Report.create({
            url: req.body.url,
            lurecategory: req.body.lurecategory,
            description: req.body.description,
            riskstatus: 'Pending',
            submissiondate: new Date()
        });

        res.status(201).json(newReport);
    } catch (err) {
        res.status(400).json({ error: 'Error saving report' });
    }
});

//Update Operation
router.put('/api/:id', requireLogin, async (req, res) => {
    try {
        if (!req.body.url?.trim() || !req.body.lurecategory?.trim()) {
            return res.status(400).json({ error: 'Required fields are missing' });
        }

        const report = await Report.findByIdAndUpdate(
            req.params.id,
            {
                url: req.body.url,
                lurecategory: req.body.lurecategory,
                description: req.body.description
            },
            { new: true, runValidators: true }
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json(report);
    } catch (err) {
        res.status(400).json({ error: 'Error updating report' });
    }
});

//Delete Operation

router.delete('/api/:id', requireLogin, async (req, res) => {
    try {
        const report = await Report.findByIdAndDelete(req.params.id);

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json({ message: 'Report deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error deleting report' });
    }
});

module.exports = router;