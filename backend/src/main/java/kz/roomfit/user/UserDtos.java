package kz.roomfit.user;

import jakarta.validation.constraints.*;
import kz.roomfit.common.Enums.*;

import java.util.Set;

public final class UserDtos {
    private UserDtos() {}

    public record Lifestyle(
            @NotNull @Min(0) @Max(2_000_000) Integer budgetMin,
            @NotNull @Min(0) @Max(2_000_000) Integer budgetMax,
            @NotNull Set<District> districts,
            @NotNull SleepSchedule sleep,
            @NotNull Guests guests,
            @NotNull Cleanliness cleanliness,
            @NotNull Smoking smoking,
            @NotNull Noise noise,
            @NotNull Pets pets
    ) {
        static Lifestyle of(User u) {
            if (!u.hasLifestyle()) return null;
            return new Lifestyle(u.getBudgetMin(), u.getBudgetMax(), u.districtsOrEmpty(), u.getSleep(),
                    u.getGuests(), u.getCleanliness(), u.getSmoking(), u.getNoise(), u.getPets());
        }
    }

    public record Me(
            Long id, String email, String university, boolean verified, boolean admin,
            String name, Integer age, Gender gender, RoommateGender roommateGender, String bio, String photoUrl,
            Lifestyle lifestyle, boolean profileComplete
    ) {
        public static Me of(User u) {
            return new Me(u.getId(), u.getEmail(), u.getUniversity(), true, u.isAdmin(),
                    u.getName(), u.getAge(), u.getGender(), u.getRoommateGender(), u.getBio(), u.getPhotoUrl(),
                    Lifestyle.of(u), u.hasBasics() && u.hasLifestyle());
        }
    }

    /** What other students see. No e-mail. */
    public record PublicUser(Long id, String name, Integer age, String university, boolean verified,
                             String bio, String photoUrl) {
        public static PublicUser of(User u) {
            return new PublicUser(u.getId(), u.getName(), u.getAge(), u.getUniversity(), true, u.getBio(), u.getPhotoUrl());
        }
    }

    public record UpdateBasics(
            @NotBlank @Size(max = 40) String name,
            @NotNull @Min(16) @Max(60) Integer age,
            @NotNull Gender gender,
            @NotNull RoommateGender roommateGender,
            @Size(max = 500) String bio,
            @Size(max = 300) String photoUrl
    ) {}
}
