package kz.roomfit.listing;

import jakarta.persistence.*;
import kz.roomfit.common.Enums.District;
import kz.roomfit.common.Enums.ListingType;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "listings")
@Getter
@Setter
@NoArgsConstructor
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long ownerId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    private ListingType type;

    @Enumerated(EnumType.STRING)
    private District district;

    private String address;
    /** Nearest university, free text, e.g. "KBTU, 10 min walk". */
    private String nearUniversity;

    /** Monthly price per person in tenge. */
    private int price;
    private int rooms;
    private LocalDate availableFrom;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_photos", joinColumns = @JoinColumn(name = "listing_id"))
    @OrderColumn(name = "position")
    @Column(name = "url")
    private List<String> photoUrls = new ArrayList<>();

    /** Set by a moderator after checking the flat (photos match, landlord exists). */
    private boolean verified;
    private boolean active = true;

    private Instant createdAt;
}
