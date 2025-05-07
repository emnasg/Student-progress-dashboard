# Steps to Start the server for front-end folks

# step-1
	cd back-end

# step-2
	npm run dev	//(if you are starting for first time)
	npm run start //(if you are starting second time)


# Student Progress Dashboard - Yash

Welcome to the **Student Progress Dashboard** project! This repository is dedicated to tracking and visualizing student progress efficiently.

### 🔄 Steps to Sync and Commit Changes

<!-- ```bash -->
# Create and switch to a new branch
git switch -c your-feature-branch

# Do your coding changes here...


# Stage your changes
git add .

# Commit your changes with a meaningful message
git commit -m "Describe your changes here"

# Push your changes to your remote feature branch
git push --set-upstream origin your-branch-name

# Switch to the main branch to ensure it's up to date
git switch main

# Pull the latest changes from the remote main branch
git pull main

# Now switch to your working (feature) branch
git switch your-branch-name

# Merge the latest changes from main into your branch
git merge main

# Check build status to ensure nothing is broken
npm run build

# Switch back to the main branch
git switch main

# Merge your feature branch into main
git merge your-branch-name

# Push final changes
git push

# List of API Backend Functions
### Login Function:
	Pass:
		login:(email, password)
	Return: 
		Object: { {status: success/failure},
			data: 
			{	isAdmin: true/false,
				jwt: token
			}
		}
### Upload CSV Function:
	Pass:
		uploadCsvFile: (Full file path:) // Get userId: from the session
	Return:
		Object: { {status: success/failure},
		data: {	
				attendanceCsvDetected: boolean,
				newCourseAdd: boolean,
				newStudents: [],
				missingStudents: [], // Support later functionality
				attendanceRecordAdded: [],
				gradeItemsAdded: []
			} }
### Load Students
	Pass:
		getStudents: (Course Offering code / optional) // Get userId: from the session
	Return:
		studentsObject: [
			org_defined_id: id,
			first_name: string,
			last_name: string,
			date_added: Date,
			coursesObject: [
				course_offering_code: int [pk],
				course_code: varchar [not  null],
				course_name: varchar [not  null],
				faculty_user_id: int [not  null,  ref: > User.user_id]
				is_archived: boolean [not  null],
				date_added: datetime [not  null],
				calculated_final_grade: float,
				attendanceReportObject: [// WE NEED to DEFINE this BETTER
					prcentageAttendance: float,
					currentStreak: string	
				],
				gradeReportObject: [// WE NEED to DEFINE this BETTER
					category_id int [pk,  increment]
					category_name varchar [not  null]
				],
			], [] // Array of Courses Object, 
		],[] // Array of Students Object
		
### 
		
> Written with [StackEdit](https://stackedit.io/).
