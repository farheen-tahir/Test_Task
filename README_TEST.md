### Project SetUp
git clone [url_provided](https://github.com/farheen-tahir/Test_Task.git)
cd project root [Test_Task]
yarn install or npm install
## Run tests:
yarn test or npm test
## Run tests with coverage:
yarn test --coverage
## Open coverage report in browser:
open coverage/lcov-report/index.html

### Test Folder Structure: 
The project contains test organized under components/__tests__/. Each test corresponds to a feature or component.

## Existing Test:
1- feedback/FeedbackForm.test.tsx (created as Feedback component was missing)
2- posts/Posts.test.tsx
3- posts/PostDetailAndComments.test.tsx
4- search/Search.test.tsx (created as Search component was missing)

✅ Passed Test

1- Feedback Form (added during task: components/feedback/Feedback.tsx):: components/__tests__/feedback/FeedbackForm.test.tsx
✔️ 4/4 Tests Passed
    - Requires a rating before submit
    - Saves feedback to AsyncStorage
    - Loads saved data on mount
    - Handles storage failure

Status: Fully Covered

2- Search Component (added during task: components/search/Search.tsx): components/__tests__/search/Search.test.tsx
✔️ 4/5 Tests Passed
    - Renders search input
    - Shows results after typing a query
    - Shows no results message when API returns empty
    - Shows spinner while loading
❌ Failed Test:
"shows error message when API fails" → Error state did not propagate; query remained in loading state.

Status: Partially Covered (Error case pending fix)

3- Posts List Component: components/__tests__/posts/Posts.test.tsx
✔️ 4/5 Tests Passed
    - Renders initial posts
    - Loads more posts on scroll
    - Prevents duplicate API calls
    - Shows loading spinner while fetching
❌ Failed Test:
"handles API error gracefully" → UI did not render expected error message (/error/i).

Status: Partially Covered (Error state incomplete)

4- Post Detail and Comments: components/__tests__/posts/PostDetailAndComments.test.tsx
❌ 0/3 Tests Passed
    - Renders the selected post details → "Test Post" not found in DOM.
    - Conditionally renders empty comments state → "No comments yet" not found.
    - Loads comments and supports refresh on scroll → "First comment" not found.
📌 Fail Reason:
Component structure and test expectations don’t align. Likely due to:
Rendering inside <SafeAreaProvider> with no children passed correctly.
Comments not hydrated in time or mock setup mismatch.

Status: Needs Fixing (Test logic + mock alignment)


Overall: 12 tests run → 8 passed ✅, 4 failed ❌

### Time Spent
4 hours approx in code understanding + project set-up + written test
15 min in documentation
15 min in library research

### AI / External Help References
- Used ChatGPT for debugging and structuring README.
- Test implementations, mocks, and adjustments written manually.
- References: React Query Testing docs, React Native Testing Library docs.