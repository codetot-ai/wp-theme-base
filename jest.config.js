export default {
	testEnvironment: 'jsdom',
	transform: {},
	extensionsToTreatAsEsm: [],
	moduleNameMapper: {
		'^lib/(.*)$': '<rootDir>/src/js/lib/$1',
	},
	testMatch: [
		'<rootDir>/src/js/**/*.test.js',
		'<rootDir>/tests/**/*.test.js',
	],
	collectCoverage: true,
	collectCoverageFrom: [
		'src/js/lib/**/*.js',
	],
	coverageDirectory: 'reports/coverage',
	coverageReporters: ['text', 'lcov', 'clover'],
};
