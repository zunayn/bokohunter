This document outlines the testing standards for the BokoHunter application. Our infrastructure utilizes Jest and React Native Testing Library, combined with a global Supabase mock to ensure tests remain fast, isolated, and free of side effects.

Note: If you do not have the testing libaries installed, please run 'npm install' or 'npm install --save-dev jest jest-expo @testing-library/react-native @testing-library/jest-native react-test-renderer'

1. Running Tests

Execute tests locally before submitting a pull request to the main branch.

    Run all tests: npm test

    Run in watch mode (for active development): npm run test:watch

2. File Structure & Naming Conventions

Test files must reside in a __tests__ directory adjacent to the feature being tested.

    Target File: src/components/FeedCard.js

    Test File: src/components/__tests__/FeedCard.test.js

3. The Global Supabase Mock

To prevent network requests and database pollution during testing, the Supabase client is automatically intercepted by our global mock located at __mocks__/@supabase/supabase-js.js.

By default, any call to supabase.from().select() or supabase.rpc() will resolve successfully with empty data ({ data: [], error: null }).