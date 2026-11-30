package kz.roomfit.listing;

import jakarta.validation.constraints.*;
import kz.roomfit.common.Enums.District;
import kz.roomfit.common.Enums.ListingType;
import kz.roomfit.user.UserDtos.PublicUser;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ListingDtos {
    private ListingDtos() {}

    public record ListingView(Long id, String title, String description, ListingType type, District district,
                              String address, String nearUniversity, int price, int rooms, LocalDate availableFrom,
                              List<String> photoUrls, boolean verified, boolean active, Instant createdAt,
                              PublicUser owner, boolean mine) {

        static ListingView of(Listing l, PublicUser owner, Long viewerId) {
            return new ListingView(l.getId(), l.getTitle(), l.getDescription(), l.getType(), l.getDistrict(),
                    l.getAddress(), l.getNearUniversity(), l.getPrice(), l.getRooms(), l.getAvailableFrom(),
                    List.copyOf(l.getPhotoUrls()), l.isVerified(), l.isActive(), l.getCreatedAt(),
                    owner, l.getOwnerId().equals(viewerId));
        }
    }

    public record ListingForm(
            @NotBlank @Size(max = 100) String title,
            @Size(max = 2000) String description,
            @NotNull ListingType type,
            @NotNull District district,
            @Size(max = 200) String address,
            @Size(max = 100) String nearUniversity,
            @Min(1) @Max(2_000_000) int price,
            @Min(1) @Max(10) int rooms,
            LocalDate availableFrom,
            @Size(max = 8) List<@Size(max = 300) String> photoUrls
    ) {}

    public record VerifyRequest(boolean verified) {}
}
