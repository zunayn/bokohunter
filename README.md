# BokoHunter (Working Name)

**Who we are:**  
Our team consists of Tim, Zunain, Anubhav, Nojan, and Nate. The BokoHunter team is passionate about fostering campus enagegement through an organic manner and giving rise to a campus culture and atmosphere that is truly unique. 

**What we're creating:**  
We're building a location-based mobile app that gamifies campus engagement. Think Pokemon Go meets university (hyper-localized) social media. Students visit campus locations, take photos, and earn rewards while discovering events and connecting with their community.

**Who it's for:** 
Texas State students who want to be more involved in campus life, discover new places and events on campus, or simply enjoy a fun, social gaming experience with their peers.

**Why we're doing this:**  
We believe campus life should be interactive and rewarding. This app addresses low student engagement by making it fun to attend events, explore campus, and share experiences. When students get notified about a basketball game and earn points for showing up, everyone wins; students have more fun, and the campus community grows stronger.

> Live demo is coming soon

## Table of Contents
* [Features](#features)
* [Technologies Used](#technologies-used)
* [Screenshots](#screenshots)
* [Setup](#setup)
* [Usage](#usage)
* [Project Status](#project-status)
* [Room for Improvement](#room-for-improvement)
* [Acknowledgements](#acknowledgements)
* [Contact](#contact)

## Features

## Sprint 1
### Contributions
Nate: "Research and set up backend for base for project, photo storage, and txst authentication"
1.Jira task: Nate- Research Supabase and backend.
[BA-105](https://cs3398-europa-s26.atlassian.net/browse/BA-105?atlOrigin=eyJpIjoiZjBjMWYwN2RkOWNkNDQwNGFkOWQzOTVmYTU2MWViMTUiLCJwIjoiaiJ9)
2.Jira task: Nate- Create Supbase project in Supabase Dashboard
[BA-90](https://cs3398-europa-s26.atlassian.net/browse/BA-90?atlOrigin=eyJpIjoiM2NkMWE4ZTk1NDE5NDg3MDk4N2YyMTRhMjRhMTY5YjEiLCJwIjoiaiJ9)
3.Jira task: Nate- Add Txstate ID Authentication and Create photos table in Supabase with columns (id, user_id, event_id, image_url, timestamp, coordinates)
[BA-97](https://cs3398-europa-s26.atlassian.net/browse/BA-97?atlOrigin=eyJpIjoiNmFhNGEyZGY5MTJkNGE2NzhiYWI1NmRiNDlmZGE5ZTkiLCJwIjoiaiJ9)

#### **Nojan Devkota**: "Integrated end-to-end notification infrastructure, including Firebase configuration, hardware permissions, background routing, and automated unit testing."

* **Jira Task: BA-61 - Configure firebase cloud messaging**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-61?atlOrigin=eyJpIjoiOWQwNDdiZGMzMDlhNGIxZWE3YTAyY2VmYWY0NzNkYjkiLCJwIjoiaiJ9) | [Bitbucket Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/3b0cb9c8c98a8e68b5adb495154a3ba0df9fc743)
* **Jira Task: BA-62 - Implement frontend notification permissions**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-62?atlOrigin=eyJpIjoiY2YzOGI2OTRmZWZjNDZlY2IxMTRiNjYyYTk0NzA4ODEiLCJwIjoiaiJ9) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/14282be209f2760e7a335092e88986055f94d47a)
* **Jira Task: BA-65 - Unit test notification payload and lifecycle**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-65?atlOrigin=eyJpIjoiZjU0MDE4ZDBjYWQzNDQ4NDhjNzU5ZTM0YzFmZDQzYWIiLCJwIjoiaiJ9) | [Bitbucket Pull Request #7](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/7)
* **Jira Task: BA-66 - Design push notification payload and routing**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-66?atlOrigin=eyJpIjoiY2NjM2ZhNmJlNjhiNDJiZWE2N2ZmM2E2NTRiZDM3NGIiLCJwIjoiaiJ9) | [Bitbucket Pull Request #3](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/3)
* **Jira Task: BA-67 - Persist expo push tokens in backend**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-67?atlOrigin=eyJpIjoiNGRmYWI5Y2FiYTQzNDZmMzhhMTE4MDllMTMxYjAwYmIiLCJwIjoiaiJ9) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/dc007cf7c433e8ed8f9e5e392b010398e227164b)

Tim: Created data model for past events, created context for user and past event data, and implemented local persistence  
1. Jira task: Define Event data model [BA-69](https://cs3398-europa-s26.atlassian.net/browse/BA-69?atlOrigin=eyJpIjoiYmI1YmViM2NlM2U3NGZjM2JhZDlhNGExMmQ5YzBjMzgiLCJwIjoiaiJ9)  
2. Jira task: Create point variables and implement logic [BA-70](https://cs3398-europa-s26.atlassian.net/browse/BA-70?atlOrigin=eyJpIjoiNWEyZjE2ZDljOTAxNDk1ZGJhMDRjYjg3M2FlYjkyZWYiLCJwIjoiaiJ9)  
3. Jira task: Build function for saving events [BA-71](https://cs3398-europa-s26.atlassian.net/browse/BA-71?atlOrigin=eyJpIjoiYzA3MWFlYmRhYWIwNGVhNGIxNzljZjg0MDBiOTE5MTMiLCJwIjoiaiJ9)  
4. Jira task: Implement basic local persistence [BA-72](https://cs3398-europa-s26.atlassian.net/browse/BA-72?atlOrigin=eyJpIjoiNjQ3M2U4ZjRhNjI4NDRjYWI2N2U2YmRhMDdmYjYzZmEiLCJwIjoiaiJ9)  
5. Jira task: Test Event Saving [BA-109](https://cs3398-europa-s26.atlassian.net/browse/BA-109?atlOrigin=eyJpIjoiODJkMGM3Yjc3ZTg5NDQzMGIzYzM5ZTQ0YzI2NjlhYmMiLCJwIjoiaiJ9)  

Anubhav: Developed the full camera feature including live preview, photo capture with geotagging, media permissions, photo review/confirmation screen, and unit test support.
* Jira Task: BA-52 - Implement Camera Component with Live Preview
   * [Jira Ticket](https://cs3398-europa-s26.atlassian.net/browse/BA-51?atlOrigin=eyJpIjoiZTdmNzNhMmE2M2Q4NDZkZWFkYzU3MzVkOGRmYjllZWUiLCJwIjoiaiJ9) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/338d25478fca82c509154c788fc343363c60eac0)
* Jira Task: BA-55 - Build Photo Preview and Confirmation Screen
   * [Jira Ticket](https://cs3398-europa-s26.atlassian.net/browse/BA-55?atlOrigin=eyJpIjoiYjYwNzNmYmYyZDBiNDllY2IyYzkyZjBkZmYxY2I1YmMiLCJwIjoiaiJ9) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/8e421045399a7098db81cb5c8a16f9f1418ea6e7)
* Jira Task: BA-53 - Set Up Camera Library and Permissions
   * [Jira Ticket](https://cs3398-europa-s26.atlassian.net/browse/BA-53?atlOrigin=eyJpIjoiY2NlYjExMDFmYjVlNDllOGI2YzU5MTI5M2JhOTg2NGQiLCJwIjoiaiJ9) | [Bitbucket Pull Request #2](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/2)
* Jira Task: BA-114 - Implement GeoTagging in Images with location permission
   * [Jira Ticket](https://cs3398-europa-s26.atlassian.net/browse/BA-114?atlOrigin=eyJpIjoiMTMwMjQzZTZmYWM3NDdjOGIxMDBjMjhhODUxMDMzYjEiLCJwIjoiaiJ9) | [Bitbucket Pull Request #6](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/6)
* Jira Task: BA-56 - Write Unit Tests for Camera Functionality
   * [Jira Ticket](https://cs3398-europa-s26.atlassian.net/browse/BA-56?atlOrigin=eyJpIjoiYWMxODE4MWE4ZGFlNGUzZDllMWMxNDJmYjI4MzdhMDIiLCJwIjoiaiJ9) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/b236aeb59f04a71a2b9536fe7f76bc9b7b976957)



### Zunain: Initialized the expo/react application, added a demo version of campus map, added event markers, and custom styling.

1. Jira Task : Initialize the Expo/React Native app and create the UI for the application and add tabs
[BA-12](https://cs3398-europa-s26.atlassian.net/browse/BA-110?atlOrigin=eyJpIjoiMDE3OTYwMWM0ZWIzNDIwMThiOWE2MTZkZmI4ZjM2NjkiLCJwIjoiaiJ9)


2. Jira Task : Create heatmap data model and mock UI screen
Link: [BA-110](https://cs3398-europa-s26.atlassian.net/browse/BA-110?atlOrigin=eyJpIjoiMDE3OTYwMWM0ZWIzNDIwMThiOWE2MTZkZmI4ZjM2NjkiLCJwIjoiaiJ9)

3. Jira Task : Add custom styling to the map for events
[BA-14](https://cs3398-europa-s26.atlassian.net/browse/BA-14?atlOrigin=eyJpIjoiN2E5ZjIzZmM3MDBmNGUzMDk0ZjU3MTAxMjdhMDRmNDciLCJwIjoiaiJ9)

4. Jira Task: Create file structure for map files and lock mock map data file and add dummy map to the app.
[BA-13](https://cs3398-europa-s26.atlassian.net/browse/BA-13?atlOrigin=eyJpIjoiODdhNTA0NDdhYWI1NDNkMGE5ZjNkNzg0MTI3N2UxNmUiLCJwIjoiaiJ9)


## Next Steps for Sprint 2

Nate: Further expand backend database for geo location and other features. Create UI for txstate login to go with backend verification. 

#### **Nojan**:
* **Auth Integration:** Link the Expo push tokens to actual `userIds` once the Supabase Auth module is finalized.
* **Deep Linking:** Update the notification router to parse `photoId` data to open the Map at specific pin locations.

Tim:  
- Work on UI for past and current events.  
- Work on logic for adding current events to the server
- Add more properties to events (such as the type of event).

Anubhav: 
- Implement Photo Upload Flow with Title, Tags, and Description Input
- Integrate Supabase Storage and Database for Feed Photo Uploads



### Zunain:

1. Make the map functionable and integrate actual event data in the map.

2. Improve the UI of the map.

3. Add security algorithms for proper check-in functionality.

4. Implement an algorithm for user content curation and connect map data with it.



Anubhav: 
- Implement Photo Upload Flow with Title, Tags, and Description Input
- Integrate Supabase Storage and Database for Feed Photo Uploads

## Sprint 2
### Contributions

#### **Nojan Devkota**: "Deployed a serverless push notification backend, automated welcome notifications via a database webhook, and built a live persistent in-app alert feed with killed-state tap recovery."

* **Jira Task: BA-64 - Create backend notification dispatcher**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-64) | [Bitbucket Pull Request #16](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/16)
* **Jira Task: BA-141 - Implement database webhook for automated welcome notification**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-141) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/c2a6f33)
* **Jira Task: BA-126 - Refactor NotificationsScreen to dynamic FlatList feed**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-126) | [Bitbucket Pull Request #19](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/19)
* **Jira Task: BA-125 - Develop AsyncStorage persistence service for notification feed**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-125) | [Bitbucket Pull Request #29](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/29)
* **Jira Task: BA-124 - Implement killed-state notification recovery logic**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-124) | [Bitbucket Pull Request #32](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/32)


#### **Zunain Nazir**: "Added zoom buttons, fixed default zoom, added 3D cameras. Linked map to DB and created event cards and a mock check-in functionality."

* **Jira Task: BA-113: Update default location and zoom for maps **
   * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-113) | [Bitbucket Pull Request #28](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/28)
* **Jira Task: BA-129: Add event cards containing event details and popularity info that are triggered by clicking on event markers **
   * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-129) | [Bitbucket Pull Request #33](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/33)


#### **Anubhav Dhungana***: "Built the end-to-end photo-sharing pipeline for BokoHunter, including the post-creation UI, Supabase cloud integration, and a dynamic community feed with live social interactions."
* Jira Task: [BA-98:](https://cs3398-europa-s26.atlassian.net/browse/BA-98) Create a new CreatePostScreen.js that receives the captured image URI. Implement form fields for Title, Tags (multi-select), and Description.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-98) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/10)
* Jira Task: [BA-99:](https://cs3398-europa-s26.atlassian.net/browse/BA-99) Implement a utility function using the existing supabase.js to convert the image URI to a Blob and upload it to the post-images bucket.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-99) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/9)
* Jira Task: [BA-100:](https://cs3398-europa-s26.atlassian.net/browse/BA-100) Write the logic to insert the post metadata—including the newly generated Storage URL and the student's user_id—into the Supabase posts table.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-100) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/26)
* Jira Task: [BA-101:](https://cs3398-europa-s26.atlassian.net/browse/BA-101) Refactor FeedScreen.js to replace hardcoded "Campus Stories" with a useEffect hook that fetches the latest posts from the Supabase posts table.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-101) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/27)
* Jira Task: [BA-102:](https://cs3398-europa-s26.atlassian.net/browse/BA-102) Build a reusable UI component for the feed that displays the uploaded image, the student's name, the post title, and formatted tags. 
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-102) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/11)
* Jira Task: [BA-127:](https://cs3398-europa-s26.atlassian.net/browse/BA-127) Implement the backend logic and frontend buttons for "Likes" and "Comments," ensuring that the counts update reactively when a user interacts with a post.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-127) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/30)


#### **Nate Jones***: "Build the UI for the account creation screen. Added test cases for every field. Connected to supabase."
* Jira Task: [BA-116:] Design account creation form UI fields: name, email, password, confirm password.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-116) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/12)
* Jira Task: [BA-118:] Add email validation logic — reject non @txstate.edu / @students.txstate.edu.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-118) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/14)
* Jira Task: [BA-119:] Display inline error message for invalid email.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-119) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/15)
* Jira Task: [BA-120:] Add password match validation + error state
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-120) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/20)
* Jira Task: [BA-121:] Connect form to backend API endpoint POST /register.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-121) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/21)
* Jira Task: [BA-122:] Handle success state — redirect or confirmation message.
	* [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-122) | [Bitbucket Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/22)


#### **Tim Sparks**: "Fixed local event data functionality. Connected local and cloud event data."
* Jira Task: BA-109: Test Event Saving
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-109) | [Bitbucket Pull Request #18](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/18)
* Jira Task: BA-135: Research how to sync local and cloud data with Supabase
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-135) | [Bitbucket Pull Request #23](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/23)
* Jira Task: BA-136: Create function for pulling global event data to device
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-136) | [Bitbucket Pull Request #25](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/25)
* Jira Task: BA-137: Create function for pushing event completion data to the cloud
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-137) | [Bitbucket Pull Request #31](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/31)


## Next Steps for Sprint 3

#### **Nojan**:
* **Event-Triggered Broadcasts:** Build a database webhook on the `global_events` table that automatically broadcasts a push notification to all users the moment a new campus event goes live.

* **Production-Grade Notification Pipeline:** Migrate the full notification system to an EAS development build, enabling native push delivery, background message handling, and real-device validation across all app states.


#### Zunain: 

* **Render a 3D Heatmap that is animated on the map to make the map experience more immmersive.
* **Link user authentication and all other features of the application and connect them to the map interface.


#### Anubhav: 
* Resolve existing bugs and optimize the data-fetching pipeline to minimize latency, ensuring a fluid UI flow and a responsive, high-fidelity experience for students navigating the campus feed.

* Architect the foundational database schema and relational logic required to support user friendships and private chatting, creating the initial structural framework for peer-to-peer community engagement.

#### Nate: 

* **fix the email validation link.
* **add a way for the user to be redirected to profile screen once account is created.
* **connect the users account with profile for full app functionality.
* **add security measures to account.

#### Tim:
* Polish global event data code
* Add more supabase security
* Fix loading and saving in local and global event lists
* Fix identical events error
* Fix fetch error that sometimes occurs on TXST wi-fi
* Make a dedicated Event screen

## Sprint 3
### Contributions

#### **Nojan Devkota**: "Implemented event-driven push from Supabase (global-events webhook, on-create Edge Function, Expo integration), deep-linking for map and social feed plus dual interaction webhooks, RSVP schema and UI, timed reminder cron with batch deduplication, and unit test planning with execution coverage."

* **Jira Task: BA-158 - Configure Supabase Global Events Webhook**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-158) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/ddcb775)
* **Jira Task: BA-159 - Develop on-event-created Edge Function**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-159) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/e3f8b9f)
* **Jira Task: BA-160 - Integrate Edge Function with Expo Push API**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-160) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/e02086f)
* **Jira Task: BA-161 - Implement Deep-Linking Notification Routing**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-161) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/9aea45d)
* **Jira Task: BA-163 - Configure Dual Interaction Webhooks**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-163) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/32a91fb)
* **Jira Task: BA-166 - Social Feed Deep-Linking Configuration**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-166) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/581c237)
* **Jira Task: BA-168 - Architect 'Event RSVPs' Database Schema**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-168) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/8b0ff6c)
* **Jira Task: BA-169 - Design Frontend RSVP Button UI**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-169) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/ca752bd)
* **Jira Task: BA-170 - Develop Timed Notification Cron Job**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-170) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/522e264)
* **Jira Task: BA-171 - Batch Processing and Redundancy Prevention**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-171) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/0b0076b)
* **Jira Task: BA-68 - Unit Test Plan**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-68) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/40e2773)
* **Jira Task: BA-198 - Test Execution and Results**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-198) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/719d332)
    

#### **Anubhav Dhungana**: "Implemented a fully functional and bug-free freindship management and social connections architecture. Secured access issues with database and transitioned to proper auth system for logging in, creating posts, comments, sending freind requests and conducitng direct messaging."

* **Jira Task: Camera UI Polishing & Theme Integration**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-150) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/39)
* **Jira Task: Implement Image Filter Module for Post-Capture Review**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-151) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/48)
* **Jira Task: Transition to Secure UserID & RLS Integration**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-152) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/60)
* **Jira Task: Architect Social Schema (Friendships & Messaging)**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-154) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/47)
* **Jira Task: Friend Discovery & Relationship Management Interface**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-155) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/66)
* **Jira Task: Real-time Direct Messaing MVP**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-156) | [Bitbucket Pull Request Commit](https://bitbucket.org/%7B67015bb9-a100-417d-a221-dd4f1300a85e%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/pull-requests/68)
* **Jira Task: Unit Testing Plan**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-159) | [Bitbucket Pull Request Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/7f84b6333a4ec74e1449ca2a53d60da16d18ff02)
* **Jira Task: Test Execution and Results**
    *  [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-196) | [Bitbucket Pull Request Commit](https://bitbucket.org/cs3398-europa-s26/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/6afe4f39328fe51462e25f911975aab0373c7ea6)



#### **Zunain Nazir**: "Desgined and implemented a way for spontaneous creation of events based on user activity in that location in an event-driven fasgion (webhooks, edge functions, LLM integration). Refactored the codebase and added search functionality, events page, updated the map UI and event card and check-in functionality, and added unit-tests for the code."

* **Jira Task: BA-148 - Add unit-tests for BokoHunter**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-148) | [Bitbucket Pull Request #62](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/62)
* **Jira Task: BA-145 - Implement user clustering logic by storing long, lat of photo/post location & compare it with existing posts from a plausible post distance and add to events table in DB.**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-145) | [Bitbucket Pull Request #49](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/49)
* **Jira Task: BA-147 - Implement search feature to search for events and people**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-158) | [Bitbucket Pull Request #58](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/58)
* **Jira Task: BA-146 - Refactor code and improve UI**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-158) | [Bitbucket Pull Request #81](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/pull-requests/81)



#### **Tim Sparks**: "Created new location-tracking system, cleaned up event-related code, added security to event database, added logic for handling conditions for event check-ins."

* **Jira Task: BA-140 - Create GPS permission handling logic**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-140) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/commits/52eecb8e0c4d172f69de37bb3f8dc54545c105b9)
* **Jira Task: BA-138 - Create logic for checking location and other requirements before allowing a user into an event**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-138) | [Bitbucket Merge Commit](https://bitbucket.org/cs3398-europa-s26/europa_s26_project/commits/ce9131619726e2206e00b598c9dbaceec73feae1)
* **Jira Task: BA-177 - create start and end for events**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-177) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/f1b54f59ff98262c2c51ef08b6c1e387a3a7dd3f)
* **Jira Task: BA-173 - Polish global event data code**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-173) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/71abf7b80014ed2376d7b896269629d3f3fa3260)
* **Jira Task: BA-176 - Refactor completed events code to work better with global events**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-176) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/514f67d87662ce8da9fb8550c09431b54f53d81d)
* **Jira Task: BA-178 - Fix 'keys' error for completed events**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-178) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/2174d4101b1656052ac016396af791101f2ad0f5)
* **Jira Task: BA-172 - Real PR Add RLS to global event table**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-172) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/3fac1819c88449c0330eef22f5132593e40122e0)
* **Jira Task: BA-179 - Real PR Add live user location updates to UI**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-179) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/0c9370e25bc5eec25e515eb6c427afabccae6bd3)
* **Jira Task: BA-181 - Add UI for completed events list**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-181) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/c5685fb7842214c7f936dd025db1245cc816e9af)
* **Jira Task: BA-142 - Refactor event check-in code**
    * [Jira](https://cs3398-europa-s26.atlassian.net/browse/BA-142) | [Bitbucket Merge Commit](https://bitbucket.org/%7B%7D/%7Bb73602d4-e22b-44ea-af3f-907aa48272e6%7D/commits/95725346ceea78a689d2a26ee9cee12da126ad84)


### Campus Map
Interactive map displaying Texas State campus with marked event locations. Users can browse the map to see available events and navigate to specific locations. The map provides real-time updates when new events are added.
#### User Stories:
1. As a developer, I want to configure the React Native environment and implement the basic react-native-maps view, to have a functional canvas centered specifically on the Texas State University campus to build future features upon.
2. As a developer, I want to render a set of "dummy" event markers using local JSON data, so I can validate the pin styling and interaction design before having a backend database ready.

### Location Database
Backend system that stores and manages all campus locations available for events. Administrators can add new locations with coordinates, names, and descriptions. The system validates locations are within campus boundaries.
#### User Stories:
1. As a developer I want to validate that location coordinates fall within campus boundaries So that only legitimate campus venues can be added to the database. 
2. As a developer I want to add new event locations with coordinates, names, and descriptions So that event organizers can select from available campus venues.

### Event Notifications
Push notification system that alerts users when new events are created or when events they're interested in are starting soon. Users receive notifications with event details, location, and potential rewards.
#### User Stories:
1. As a Texas State Student, I would like to receive a push notification when a new event is added to the map, so that I can immediately see opportunities to earn points and not miss out on campus activities.
2. As a BokoHunter user, I would like to receive a reminder notification 15 minutes before an event starts, so that I have enough time to reach the location and check in for rewards.

### Event History
Personal history tracker that logs all events a user has completed. Shows photos taken, points earned, and timestamps for each event. Users can revisit their campus journey and share achievements with friends.
#### User Stories:
1. As a user, I want my completed events and earned points to be saved automatically, so that I don't lose my progress when I close the app.
2. As a user, I want to browse a visual list of my past campus adventures, so that I can see the photos I have taken and my total point accumulation.

### Photo Capture & Upload
Camera integration allowing users to take photos at event locations and upload them to verify attendance. Photos are geotagged and timestamped to ensure users are actually at the location.
#### User Stories: 
1. As a Texas State student attending a campus event, I would like to take photos using the app's camera so that I can document my attendance and share my experience with the BokoHunter community.
2. As a Texas State student using BokoHunter, I would like my event photos to be automatically geotagged and timestamped when uploaded so that my attendance at the correct location is verified and I can earn points.

## Technologies Used

- [React Native](https://reactnative.dev/) - Cross-platform mobile development framework (Current version uses react native 0.84)
- [Expo](https://expo.dev/) - Development platform and tooling for React Native apps (Current version uses SDK 54)
- [Node.js](https://nodejs.org/) - Backend server runtime
- [Firebase](https://firebase.google.com/) or [Supabase](https://supabase.com/) - Authentication, database, and storage
- [Google Maps API](https://developers.google.com/maps) or [Mapbox](https://www.mapbox.com/) - Interactive campus maps
- [React Native Maps](https://github.com/react-native-maps/react-native-maps) - Map components for mobile
- [Firebase Cloud Messaging](https://firebase.google.com/products/cloud-messaging) - Push notifications


## Screenshots
### Planned logo for BokoHunter (AI Assisted)
![Planned Logo](bokohunter-planned-logo.png)



## Getting Started (First-time setup)

If you just cloned/imported this repo, follow these steps from scratch.

### 1) Prerequisites

Install these on your machine:

- **Node.js 20 LTS** (We use Node.js, using older versions might give compatibility issues)
- **npm** (comes with Node)
- **Git**
- Optional but recommended:
  - **Expo Go** app on your phone (iOS/Android) (Please note that we use SDK 54 in the project, so your app will need to have the same SDK version)
  - **Android Studio** (for Android emulator)
  - **Xcode** (for iOS simulator on macOS)

Check installed versions:

```bash
node -v
npm -v
```

### 2) Clone the repository


### 3) Install dependencies

```bash
npm install
```

Note: If you are having trouble running the app because of expo-notifications, please install it with the following command:
```bash
npx expo install expo-notifications
```

### 4) Start the Expo development server

```bash
npm run start
```
(This opens the Expo Dev Tools/terminal session with options to launch on device/simulator/web.)


## Run the app using the Expo Go app, iOS or android simulator.


### Another option is to try the Web preview

```bash
npm run web
```

---

## Available Scripts

From `BokoHunter/`:

- `npm run start` → Start Expo dev server
- `npm run android` → Launch on Android
- `npm run ios` → Launch on iOS (macOS only)
- `npm run web` → Run web build

---

## Project Structure

```
BokoHunter/
├─ App.js
├─ app.json
├─ babel.config.js
├─ package.json
└─ assets/
   ├─ icon.png
   ├─ splash.png
   ├─ adaptive-icon.png
   └─ favicon.png
```

---

## Expo Notes

- This app is configured for **Expo SDK 54**.
- Most configuration is in `app.json`.
- Babel setup is in `babel.config.js` (includes `react-native-reanimated/plugin`).

---

## Troubleshooting

### 1) `npm install` fails with 403 / proxy errors

Possible causes:
- Corporate/network policy blocks npm registry
- Proxy is required but not configured

Try:

```bash
npm config get registry
npm config set registry https://registry.npmjs.org/
npm cache clean --force
npm install
```

### 2) Metro bundler cache issues / stale modules

```bash
npx expo start -c
```


## Usage

**Example:**
When there's a basketball game at Strahan Arena, you'll receive a notification. Open the app, navigate to the arena using the map, take a photo at the venue, and earn 50 points. Your photo joins the community feed for that event.



## Project Status

Project is: **Planned**

Currently in the planning phase.


## Room for Improvement
> Will be added as we start the work on the project.


**To do:**
- Set up development environment
- Design database schema
- Create UI wireframes
- Implement authentication
- Build campus map interface
- Develop photo upload system
- Create notification service
- Add user profile features
- Implement points/rewards system

## Acknowledgements
Give credit here.
- This project was inspired by Niantic's Pokemon Go!


## Contact

Created by the BokoHunter Team:
- Tim
- Zunain
- Anubhav
- Nojan
- Nate

Questions or suggestions? Feel free to reach out @ anubhavforswe@gmail.com!

## License

This project is open source and available under the [MIT License](LICENSE).

```
MIT License

Copyright (c) 2026 BokoHunter Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
