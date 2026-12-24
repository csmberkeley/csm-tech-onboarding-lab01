/*
 * Jest config, trimmed down from csm_web's jest.config.ts.
 */
import { JestConfigWithTsJest } from "ts-jest";
import { jsWithTs as defaultTsJestTransform } from "ts-jest/presets";

const jestConfig: JestConfigWithTsJest = {
  clearMocks: true,
  testEnvironment: "jsdom",
  roots: ["<rootDir>/csm_web/frontend/src"],
  moduleNameMapper: {
    "\\.(s[ac]ss|css)$": "<rootDir>/csm_web/frontend/src/tests/__mocks__/styleMock.ts"
  },
  transform: {
    ...defaultTsJestTransform.transform
  }
};

export default jestConfig;
