<?php
/**
 * 404 Template
 *
 * @package codetot
 * @author codetot
 * @since 1.0.0
 */

get_header();
?>

<div class="error-404 py-5">
	<div class="container">
		<div class="row justify-content-center text-center">
			<div class="col-lg-6">
				<h1 class="error-404__title display-1 fw-bold mb-3"><?php esc_html_e( '404', 'codetot' ); ?></h1>
				<p class="error-404__description fs-4 mb-4"><?php esc_html_e( 'Page not found.', 'codetot' ); ?></p>
				<a class="btn btn-primary error-404__link" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<?php esc_html_e( 'Back to Home', 'codetot' ); ?>
				</a>
			</div>
		</div>
	</div>
</div>

<?php
get_footer();
