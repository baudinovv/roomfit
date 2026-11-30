package kz.roomfit.common;

/**
 * Lifestyle and profile enums. Matching uses ONLY lifestyle (sleep, guests, cleanliness,
 * smoking, noise, pets, budget, district). Ethnicity, religion and home region are never
 * collected (see Do-No-Harm in the project context).
 * <p>
 * The order of constants matters for SleepSchedule, Guests, Cleanliness and Noise:
 * the engine compares their ordinals.
 */
public final class Enums {
    private Enums() {}

    public enum Gender { FEMALE, MALE }

    /** Safety filter: some students only want a roommate of the same gender. */
    public enum RoommateGender { SAME, ANY }

    /** Almaty city districts. */
    public enum District { ALATAU, ALMALY, AUEZOV, BOSTANDYK, ZHETYSU, MEDEU, NAURYZBAY, TURKSIB }

    public enum SleepSchedule { EARLY, MIDDLE, LATE }

    public enum Guests { RARELY, SOMETIMES, OFTEN }

    public enum Cleanliness { RELAXED, AVERAGE, VERY_TIDY }

    public enum Smoking { NON_SMOKER, OUTSIDE_ONLY, SMOKER }

    public enum Noise { QUIET, MODERATE, LIVELY }

    public enum Pets { HAS_PET, OK_WITH_PETS, NO_PETS }

    public enum ListingType { ROOM, APARTMENT }

    public enum ReportReason { FAKE_PROFILE, FAKE_LISTING, HARASSMENT, SCAM, UNSAFE, OTHER }
}
