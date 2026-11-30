package kz.roomfit.match;

import kz.roomfit.common.Enums.*;
import kz.roomfit.match.MatchEngine.Point;
import kz.roomfit.match.MatchEngine.Profile;
import kz.roomfit.match.MatchEngine.Severity;
import org.junit.jupiter.api.Test;

import java.util.EnumSet;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class MatchEngineTest {

    private static Profile dana() {
        return new Profile(1L, Gender.FEMALE, RoommateGender.SAME, "KBTU", 80_000, 105_000,
                EnumSet.of(District.ALMALY, District.BOSTANDYK), SleepSchedule.MIDDLE, Guests.RARELY,
                Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.QUIET, Pets.OK_WITH_PETS);
    }

    private static Profile with(Profile p, Long id, Gender g, int min, int max, SleepSchedule sleep, Guests guests,
                                Smoking smoking, Pets pets) {
        return new Profile(id, g, RoommateGender.ANY, "SDU", min, max, p.districts(), sleep, guests,
                p.cleanliness(), smoking, p.noise(), pets);
    }

    private static List<String> codes(List<Point> points) {
        return points.stream().map(Point::code).toList();
    }

    @Test
    void similarStudentsGetReasonsAndNoConflicts() {
        Profile me = dana();
        Profile other = with(me, 2L, Gender.FEMALE, 90_000, 110_000, SleepSchedule.MIDDLE, Guests.RARELY,
                Smoking.NON_SMOKER, Pets.NO_PETS);

        var r = MatchEngine.evaluate(me, other);

        assertThat(r.compatible()).isTrue();
        assertThat(codes(r.reasons())).contains("BUDGET_OVERLAP", "SAME_DISTRICT", "SAME_SLEEP", "SAME_GUESTS",
                "BOTH_NON_SMOKERS");
        assertThat(r.conflicts()).isEmpty();
        assertThat(r.reasons().getFirst().mine()).isEqualTo("90000-105000");
    }

    @Test
    void guestsAndSleepGapsAreExplainedAsConflicts() {
        Profile me = dana();
        Profile other = with(me, 2L, Gender.FEMALE, 90_000, 110_000, SleepSchedule.LATE, Guests.OFTEN,
                Smoking.NON_SMOKER, Pets.NO_PETS);

        var r = MatchEngine.evaluate(me, other);

        assertThat(codes(r.conflicts())).contains("GUESTS_DIFFERS");
        assertThat(r.conflicts()).filteredOn(p -> p.code().equals("GUESTS_DIFFERS"))
                .extracting(Point::severity).containsExactly(Severity.HIGH);
        // One step apart on sleep is not flagged; one step on guests would be.
        assertThat(codes(r.conflicts())).doesNotContain("SLEEP_DIFFERS");
    }

    @Test
    void sameGenderPreferenceIsAHardFilterBothWays() {
        Profile me = dana();
        Profile male = with(me, 2L, Gender.MALE, 90_000, 110_000, SleepSchedule.MIDDLE, Guests.RARELY,
                Smoking.NON_SMOKER, Pets.NO_PETS);

        assertThat(MatchEngine.passesFilters(me, male)).isFalse();
        assertThat(MatchEngine.passesFilters(male, me)).isFalse();
    }

    @Test
    void budgetsThatDoNotOverlapAreFiltered() {
        Profile me = dana();
        Profile rich = with(me, 2L, Gender.FEMALE, 150_000, 200_000, SleepSchedule.MIDDLE, Guests.RARELY,
                Smoking.NON_SMOKER, Pets.NO_PETS);

        var r = MatchEngine.evaluate(me, rich);
        assertThat(r.compatible()).isFalse();
        assertThat(codes(r.conflicts())).contains("BUDGET_NO_OVERLAP");
    }

    @Test
    void smokerWithNonSmokerAndPetWithNoPetsAreHighConflicts() {
        Profile me = new Profile(1L, Gender.MALE, RoommateGender.ANY, "KBTU", 50_000, 100_000,
                EnumSet.noneOf(District.class), SleepSchedule.EARLY, Guests.RARELY, Cleanliness.VERY_TIDY,
                Smoking.NON_SMOKER, Noise.QUIET, Pets.NO_PETS);
        Profile other = new Profile(2L, Gender.MALE, RoommateGender.ANY, "IITU", 50_000, 80_000,
                EnumSet.of(District.AUEZOV), SleepSchedule.LATE, Guests.OFTEN, Cleanliness.RELAXED,
                Smoking.SMOKER, Noise.LIVELY, Pets.HAS_PET);

        var r = MatchEngine.evaluate(me, other);

        assertThat(r.conflicts()).filteredOn(p -> p.severity() == Severity.HIGH).extracting(Point::code)
                .contains("SMOKING_DIFFERS", "PETS_DIFFER", "SLEEP_DIFFERS", "GUESTS_DIFFERS");
        // Empty district preference means "anywhere": no district point either way.
        assertThat(codes(r.reasons())).doesNotContain("SAME_DISTRICT");
        assertThat(codes(r.conflicts())).doesNotContain("NO_COMMON_DISTRICT");
        assertThat(r.score()).isNegative();
    }
}
