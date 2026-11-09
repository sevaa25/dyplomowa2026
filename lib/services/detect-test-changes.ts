import { TestDto } from "../validations/test";

export function checkTestChanges(original: TestDto, current: TestDto) {

  const originalProfiles = original.profiles.map((p) => p.name.trim().toLowerCase());
  const currentProfiles = current.profiles.map((p) => p.name.trim().toLowerCase());

  const isChangeStructural = JSON.stringify(originalProfiles) !== JSON.stringify(currentProfiles) ||
    JSON.stringify(original.questions) !== JSON.stringify(current.questions);

  const isChangeCosmetic = original.name.trim() !== current.name.trim() ||
    (original.description ?? "").trim() !== (current.description ?? "").trim() ||
    JSON.stringify(original.categories) !== JSON.stringify(current.categories) ||
    JSON.stringify(original.profiles.map((p) => p.description)) !== JSON.stringify(current.profiles.map((p) => p.description));

  return {
    hasChanges: isChangeStructural || isChangeCosmetic,
    isChangeStructural,
  };
}