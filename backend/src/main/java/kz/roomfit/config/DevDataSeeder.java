package kz.roomfit.config;

import kz.roomfit.common.Enums.*;
import kz.roomfit.listing.Listing;
import kz.roomfit.listing.ListingRepository;
import kz.roomfit.user.User;
import kz.roomfit.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.List;

/** Fills an empty database with fictional demo students and listings (dev mode only). */
@Component
@ConditionalOnProperty(name = "roomfit.dev-mode", havingValue = "true")
public class DevDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

    private final UserRepository users;
    private final ListingRepository listings;

    public DevDataSeeder(UserRepository users, ListingRepository listings) {
        this.users = users;
        this.listings = listings;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) return;

        User aruzhan = student("demo.aruzhan@kbtu.kz", "KBTU", "Aruzhan", 21, Gender.FEMALE, RoommateGender.SAME,
                "3rd year IS student. Quiet on weekdays, love cooking on weekends.",
                90_000, 110_000, EnumSet.of(District.ALMALY, District.BOSTANDYK),
                SleepSchedule.MIDDLE, Guests.SOMETIMES, Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.QUIET, Pets.NO_PETS);
        User aigerim = student("demo.aigerim@sdu.edu.kz", "SDU", "Aigerim", 19, Gender.FEMALE, RoommateGender.SAME,
                "Economics, 2nd year. Early bird, gym at 7.",
                70_000, 95_000, EnumSet.of(District.BOSTANDYK, District.AUEZOV),
                SleepSchedule.EARLY, Guests.RARELY, Cleanliness.AVERAGE, Smoking.NON_SMOKER, Noise.QUIET, Pets.OK_WITH_PETS);
        User madina = student("demo.madina@narxoz.kz", "Narxoz", "Madina", 22, Gender.FEMALE, RoommateGender.ANY,
                "Finance, 4th year. Have a cat named Bauyrsak.",
                100_000, 140_000, EnumSet.of(District.BOSTANDYK, District.AUEZOV),
                SleepSchedule.LATE, Guests.OFTEN, Cleanliness.AVERAGE, Smoking.OUTSIDE_ONLY, Noise.LIVELY, Pets.HAS_PET);
        User kamila = student("demo.kamila@almau.edu.kz", "AlmaU", "Kamila", 20, Gender.FEMALE, RoommateGender.SAME,
                "Marketing student, work part-time in a coffee shop.",
                80_000, 120_000, EnumSet.of(District.ALMALY, District.MEDEU),
                SleepSchedule.MIDDLE, Guests.SOMETIMES, Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.MODERATE, Pets.NO_PETS);
        User zhanel = student("demo.zhanel@kimep.kz", "KIMEP", "Zhanel", 21, Gender.FEMALE, RoommateGender.ANY,
                "International relations. Usually in the library until late.",
                90_000, 130_000, EnumSet.of(District.MEDEU, District.ALMALY),
                SleepSchedule.LATE, Guests.RARELY, Cleanliness.AVERAGE, Smoking.NON_SMOKER, Noise.QUIET, Pets.OK_WITH_PETS);
        User timur = student("demo.timur@kbtu.kz", "KBTU", "Timur", 21, Gender.MALE, RoommateGender.SAME,
                "Software engineering, 3rd year. Hackathons and football.",
                80_000, 110_000, EnumSet.of(District.ALMALY, District.BOSTANDYK),
                SleepSchedule.LATE, Guests.SOMETIMES, Cleanliness.AVERAGE, Smoking.NON_SMOKER, Noise.MODERATE, Pets.NO_PETS);
        User nursultan = student("demo.nursultan@satbayev.university", "Satbayev University", "Nursultan", 20, Gender.MALE,
                RoommateGender.ANY, "Petroleum engineering. Early riser, very organized.",
                60_000, 90_000, EnumSet.of(District.BOSTANDYK),
                SleepSchedule.EARLY, Guests.RARELY, Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.QUIET, Pets.NO_PETS);
        User arman = student("demo.arman@iitu.edu.kz", "IITU", "Arman", 19, Gender.MALE, RoommateGender.ANY,
                "1st year, moved from Shymkent. Gamer, friendly.",
                50_000, 80_000, EnumSet.of(District.ALMALY, District.AUEZOV),
                SleepSchedule.LATE, Guests.OFTEN, Cleanliness.RELAXED, Smoking.SMOKER, Noise.LIVELY, Pets.OK_WITH_PETS);
        User dias = student("demo.dias@kbtu.kz", "KBTU", "Dias", 22, Gender.MALE, RoommateGender.SAME,
                "Petroleum engineering master's. Cook a mean plov.",
                90_000, 120_000, EnumSet.of(District.ALMALY),
                SleepSchedule.MIDDLE, Guests.SOMETIMES, Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.QUIET, Pets.NO_PETS);
        User dana = student("demo.dana@kbtu.kz", "KBTU", "Dana", 20, Gender.FEMALE, RoommateGender.SAME,
                "3rd year, moving out from relatives. Looking for a calm flat near campus.",
                80_000, 105_000, EnumSet.of(District.ALMALY, District.BOSTANDYK),
                SleepSchedule.MIDDLE, Guests.RARELY, Cleanliness.VERY_TIDY, Smoking.NON_SMOKER, Noise.QUIET, Pets.OK_WITH_PETS);

        users.saveAll(List.of(aruzhan, aigerim, madina, kamila, zhanel, timur, nursultan, arman, dias, dana));

        listings.saveAll(List.of(
                listing(aruzhan, "Room in a 2-room flat near KBTU", ListingType.ROOM, District.ALMALY,
                        "Tole Bi / Panfilov", "KBTU, 10 min walk", 100_000, 2, true,
                        "Bright room, furnished, washing machine, fast Wi-Fi. Looking for a tidy female student."),
                listing(timur, "Looking for a flatmate, 3 rooms, Bostandyk", ListingType.ROOM, District.BOSTANDYK,
                        "Timiryazev / Baizakov", "Satbayev University, 15 min by bus", 85_000, 3, true,
                        "Two of us already live here (KBTU, Satbayev). Big kitchen, quiet building."),
                listing(madina, "Whole 1-room flat near Mega", ListingType.APARTMENT, District.BOSTANDYK,
                        "Rozybakiev / Al-Farabi", "KIMEP, 20 min by bus", 220_000, 1, false,
                        "I am moving out in January. The landlord is fine with students and pets."),
                listing(dias, "Room for a male student, Almaly", ListingType.ROOM, District.ALMALY,
                        "Abylai Khan / Gogol", "KBTU, 7 min walk", 95_000, 2, true,
                        "Renovated in 2025, separate rooms, utilities included."),
                listing(zhanel, "Room in Medeu, mountain view", ListingType.ROOM, District.MEDEU,
                        "Dostyk / Abay", "KIMEP, 15 min walk", 120_000, 2, false,
                        "Calm neighbourhood, 6th floor, balcony. Female student preferred."),
                listing(arman, "Cheap room in Auezov", ListingType.ROOM, District.AUEZOV,
                        "Momyshuly / Abay", "IITU, 25 min by bus", 60_000, 3, false,
                        "Three guys, relaxed atmosphere. Smoking on the balcony only.")
        ));
        log.info("[DEV] Seeded 10 demo students and 6 listings. Demo students accept introductions automatically.");
    }

    private static User student(String email, String university, String name, int age, Gender gender,
                                RoommateGender roommateGender, String bio, int budgetMin, int budgetMax,
                                EnumSet<District> districts, SleepSchedule sleep, Guests guests,
                                Cleanliness cleanliness, Smoking smoking, Noise noise, Pets pets) {
        User u = new User(email, university);
        u.setDemo(true);
        u.setConsentAt(Instant.now());
        u.setName(name);
        u.setAge(age);
        u.setGender(gender);
        u.setRoommateGender(roommateGender);
        u.setBio(bio);
        u.setBudgetMin(budgetMin);
        u.setBudgetMax(budgetMax);
        u.setDistricts(districts);
        u.setSleep(sleep);
        u.setGuests(guests);
        u.setCleanliness(cleanliness);
        u.setSmoking(smoking);
        u.setNoise(noise);
        u.setPets(pets);
        return u;
    }

    private static Listing listing(User owner, String title, ListingType type, District district, String address,
                                   String nearUniversity, int price, int rooms, boolean verified, String description) {
        Listing l = new Listing();
        l.setOwnerId(owner.getId());
        l.setTitle(title);
        l.setType(type);
        l.setDistrict(district);
        l.setAddress(address);
        l.setNearUniversity(nearUniversity);
        l.setPrice(price);
        l.setRooms(rooms);
        l.setVerified(verified);
        l.setDescription(description);
        l.setAvailableFrom(LocalDate.now().plusWeeks(2));
        l.setCreatedAt(Instant.now());
        return l;
    }
}
