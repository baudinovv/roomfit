package kz.roomfit.user;

import jakarta.persistence.*;
import kz.roomfit.common.Enums.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** University e-mail; the account exists only after the code sent to it was confirmed. */
    @Column(nullable = false, unique = true)
    private String email;

    private String university;
    private boolean admin;
    /** Seeded demo account (dev mode only): accepts introductions automatically. */
    private boolean demo;
    private Instant createdAt;
    private Instant consentAt;

    // ---- Basic profile ----
    private String name;
    private Integer age;
    @Enumerated(EnumType.STRING)
    private Gender gender;
    @Enumerated(EnumType.STRING)
    private RoommateGender roommateGender = RoommateGender.ANY;
    @Column(length = 500)
    private String bio;
    private String photoUrl;

    // ---- Lifestyle profile (8 questions) ----
    private Integer budgetMin;
    private Integer budgetMax;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_districts", joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "district")
    private Set<District> districts = new HashSet<>();
    @Enumerated(EnumType.STRING)
    private SleepSchedule sleep;
    @Enumerated(EnumType.STRING)
    private Guests guests;
    @Enumerated(EnumType.STRING)
    private Cleanliness cleanliness;
    @Enumerated(EnumType.STRING)
    private Smoking smoking;
    @Enumerated(EnumType.STRING)
    private Noise noise;
    @Enumerated(EnumType.STRING)
    private Pets pets;

    public User(String email, String university) {
        this.email = email;
        this.university = university;
        this.createdAt = Instant.now();
    }

    public boolean hasBasics() {
        return name != null && !name.isBlank() && age != null && gender != null;
    }

    public boolean hasLifestyle() {
        return budgetMin != null && budgetMax != null && sleep != null && guests != null
                && cleanliness != null && smoking != null && noise != null && pets != null;
    }

    public Set<District> districtsOrEmpty() {
        return districts == null || districts.isEmpty() ? EnumSet.noneOf(District.class) : EnumSet.copyOf(districts);
    }
}
