package kz.roomfit.listing;

import kz.roomfit.common.Enums.District;
import kz.roomfit.common.Enums.ListingType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    @Query("""
            select l from Listing l
            where l.active = true
              and (:maxPrice is null or l.price <= :maxPrice)
              and (:district is null or l.district = :district)
              and (:type is null or l.type = :type)
              and (:verifiedOnly = false or l.verified = true)
            order by l.verified desc, l.createdAt desc
            """)
    List<Listing> search(Integer maxPrice, District district, ListingType type, boolean verifiedOnly);

    List<Listing> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
