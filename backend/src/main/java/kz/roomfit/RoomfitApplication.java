package kz.roomfit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class RoomfitApplication {
    public static void main(String[] args) {
        SpringApplication.run(RoomfitApplication.class, args);
    }
}
