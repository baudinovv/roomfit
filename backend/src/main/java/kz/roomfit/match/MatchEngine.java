package kz.roomfit.match;

import kz.roomfit.common.Enums.*;
import kz.roomfit.user.User;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Explainable compatibility. Instead of a black-box percentage, every match lists
 * "why you match" (reasons) and "potential conflicts". The score is used only to sort.
 * <p>
 * Only lifestyle is compared: budget, district, sleep, guests, cleanliness, smoking, noise, pets.
 * Pure function with no Spring dependencies, so it is easy to test and audit for bias.
 */
public final class MatchEngine {

    private MatchEngine() {}

    public enum Severity { LOW, HIGH }

    /**
     * @param field  which question this is about (budget, district, sleep, ...); the app translates it
     * @param code   stable key, e.g. SAME_SLEEP or SLEEP_DIFFERS
     * @param mine   the viewer's answer (enum name or text)
     * @param theirs the other student's answer
     */
    public record Point(String field, String code, String mine, String theirs, Severity severity) {
        static Point reason(String field, String code, String mine, String theirs) {
            return new Point(field, code, mine, theirs, null);
        }

        static Point conflict(String field, String code, String mine, String theirs, Severity severity) {
            return new Point(field, code, mine, theirs, severity);
        }
    }

    public record Result(boolean compatible, int score, List<Point> reasons, List<Point> conflicts) {}

    public record Profile(Long id, Gender gender, RoommateGender roommateGender, String university,
                          int budgetMin, int budgetMax, Set<District> districts,
                          SleepSchedule sleep, Guests guests, Cleanliness cleanliness,
                          Smoking smoking, Noise noise, Pets pets) {

        public static Profile of(User u) {
            return new Profile(u.getId(), u.getGender(), u.getRoommateGender(), u.getUniversity(),
                    u.getBudgetMin(), u.getBudgetMax(), u.districtsOrEmpty(),
                    u.getSleep(), u.getGuests(), u.getCleanliness(), u.getSmoking(), u.getNoise(), u.getPets());
        }
    }

    /** Hard filters: both students' gender preferences and an overlapping budget. */
    public static boolean passesFilters(Profile me, Profile other) {
        if (!genderOk(me, other) || !genderOk(other, me)) return false;
        return Math.max(me.budgetMin(), other.budgetMin()) <= Math.min(me.budgetMax(), other.budgetMax());
    }

    private static boolean genderOk(Profile who, Profile candidate) {
        return who.roommateGender() != RoommateGender.SAME || who.gender() == candidate.gender();
    }

    public static Result evaluate(Profile me, Profile other) {
        List<Point> reasons = new ArrayList<>();
        List<Point> conflicts = new ArrayList<>();
        int score = 0;
        boolean compatible = passesFilters(me, other);

        // Budget
        int from = Math.max(me.budgetMin(), other.budgetMin());
        int to = Math.min(me.budgetMax(), other.budgetMax());
        String myBudget = me.budgetMin() + "-" + me.budgetMax();
        String theirBudget = other.budgetMin() + "-" + other.budgetMax();
        if (from <= to) {
            reasons.add(Point.reason("budget", "BUDGET_OVERLAP", from + "-" + to, theirBudget));
            score += 2;
        } else {
            conflicts.add(Point.conflict("budget", "BUDGET_NO_OVERLAP", myBudget, theirBudget, Severity.HIGH));
            score -= 5;
        }

        // District: empty set means "any district is fine"
        if (!me.districts().isEmpty() && !other.districts().isEmpty()) {
            Set<District> common = EnumSet.copyOf(me.districts());
            common.retainAll(other.districts());
            if (!common.isEmpty()) {
                reasons.add(Point.reason("district", "SAME_DISTRICT", join(common), join(other.districts())));
                score += 2;
            } else {
                conflicts.add(Point.conflict("district", "NO_COMMON_DISTRICT",
                        join(me.districts()), join(other.districts()), Severity.LOW));
                score -= 1;
            }
        }

        // Ordinal questions: same answer = reason, far apart = conflict.
        // Guests and cleanliness caused most conflicts in interviews, so even a one-step gap is flagged.
        score += ordinal("sleep", me.sleep(), other.sleep(), 3, false, reasons, conflicts);
        score += ordinal("guests", me.guests(), other.guests(), 3, true, reasons, conflicts);
        score += ordinal("cleanliness", me.cleanliness(), other.cleanliness(), 3, true, reasons, conflicts);
        score += ordinal("noise", me.noise(), other.noise(), 2, false, reasons, conflicts);

        // Smoking
        Smoking a = me.smoking(), b = other.smoking();
        if (a == Smoking.NON_SMOKER && b == Smoking.NON_SMOKER) {
            reasons.add(Point.reason("smoking", "BOTH_NON_SMOKERS", a.name(), b.name()));
            score += 3;
        } else if (a == b) {
            reasons.add(Point.reason("smoking", "SAME_SMOKING", a.name(), b.name()));
            score += 1;
        } else if (a == Smoking.SMOKER || b == Smoking.SMOKER) {
            conflicts.add(Point.conflict("smoking", "SMOKING_DIFFERS", a.name(), b.name(),
                    a == Smoking.NON_SMOKER || b == Smoking.NON_SMOKER ? Severity.HIGH : Severity.LOW));
            score -= 3;
        } else {
            conflicts.add(Point.conflict("smoking", "SMOKING_DIFFERS", a.name(), b.name(), Severity.LOW));
            score -= 1;
        }

        // Pets
        Pets p = me.pets(), q = other.pets();
        boolean someoneHasPet = p == Pets.HAS_PET || q == Pets.HAS_PET;
        boolean someoneRefuses = p == Pets.NO_PETS || q == Pets.NO_PETS;
        if (someoneHasPet && someoneRefuses) {
            conflicts.add(Point.conflict("pets", "PETS_DIFFER", p.name(), q.name(), Severity.HIGH));
            score -= 4;
        } else if (someoneHasPet) {
            reasons.add(Point.reason("pets", "PETS_OK", p.name(), q.name()));
            score += 1;
        } else if (p == Pets.NO_PETS && q == Pets.NO_PETS) {
            reasons.add(Point.reason("pets", "BOTH_NO_PETS", p.name(), q.name()));
            score += 1;
        }

        // Same university: nice to have, small weight
        if (me.university() != null && me.university().equals(other.university())) {
            reasons.add(Point.reason("university", "SAME_UNIVERSITY", me.university(), other.university()));
            score += 1;
        }

        return new Result(compatible, score, reasons, conflicts);
    }

    private static <E extends Enum<E>> int ordinal(String field, E mine, E theirs, int weight, boolean flagOneStep,
                                                  List<Point> reasons, List<Point> conflicts) {
        int gap = Math.abs(mine.ordinal() - theirs.ordinal());
        String code = field.toUpperCase();
        if (gap == 0) {
            reasons.add(Point.reason(field, "SAME_" + code, mine.name(), theirs.name()));
            return weight;
        }
        if (gap >= 2) {
            conflicts.add(Point.conflict(field, code + "_DIFFERS", mine.name(), theirs.name(), Severity.HIGH));
            return -weight;
        }
        if (flagOneStep) {
            conflicts.add(Point.conflict(field, code + "_DIFFERS", mine.name(), theirs.name(), Severity.LOW));
        }
        return 0;
    }

    private static String join(Set<District> districts) {
        return districts.stream().sorted().map(Enum::name).collect(Collectors.joining(","));
    }
}
